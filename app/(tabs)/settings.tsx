import { useActiveWorkout } from '../../lib/activeWorkout'
import { increments, standardStep } from '../../lib/loadSteps'
import { Toggle } from '../../components/Toggle'
import * as Updates from "expo-updates"
import { Birthday } from '../../components/Birthday'
import { Link } from 'expo-router'
import { legal } from '../../lib/legal'
import { DeleteAccount } from '../../components/DeleteAccount'
import { NotificationSettings } from '../../components/NotificationSettings'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Action } from '../../components/Action'
import { PageTitle } from '../../components/Brand'
import { AthleteCard } from '../../components/AthleteCard'
import { SettingChoice } from '../../components/SettingChoice'
import { AccountHeader, Appearance, SettingRow, SettingsGroup } from '../../components/SettingsGroup'
import { useAuth } from '../../lib/auth'
import { useTheme } from '../../lib/theme'
import { useProfile } from '../../lib/useProfile'

function duration(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  if (!minutes) return seconds + ' sec'
  return minutes + ' min' + (remainder ? ' ' + remainder + ' sec' : '')
}

export default function Settings() {
  const { session } = useAuth()
  return session ? <SettingsForm key={session.user.id} userId={session.user.id} /> : null
}

function SettingsForm({ userId }: { userId: string }) {
  const { client, session } = useAuth()
  const { colors } = useTheme()
  const form = useProfile(userId)
  const { profile } = form
  const { logging } = useActiveWorkout()
  const [leaving, setLeaving] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const busy = leaving || form.saving || photoBusy
  const controls = { editing: form.editing, disabled: busy }

  async function signOut() {
    setLeaving(true)
    setLogoutError('')
    try {
      const { error } = await client.auth.signOut({ scope: 'local' })
      if (error) throw error
    } catch {
      setLogoutError('Unable to sign out. Check your connection and try again.')
    } finally {
      setLeaving(false)
    }
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerClassName="px-5 py-6">
        <View className="w-full max-w-xl self-center gap-5">
          <PageTitle title="Settings" />
          <SettingsGroup title="Profile">
            {profile ? (
              <>
                <AthleteCard {...controls} profile={profile} edit={form.edit} onPhotoBusy={setPhotoBusy} />
                {form.editing ? (
                  <View className="px-4"><Birthday value={profile.birthday} disabled={busy} onChange={birthday => form.edit({ birthday })} /></View>
                ) : (
                  <SettingRow divider icon="gift-outline" label="Birthday">
                    <Text className="shrink font-semibold" style={{ color: colors.muted }}>{profile.birthday ?? 'Not set'}</Text>
                  </SettingRow>
                )}
                <SettingChoice {...controls} divider icon="person-outline" label="Sex" value={profile.sex}
                  options={['Female', 'Male', 'Other', 'Prefer not to say']} onSelect={sex => form.edit({ sex })} />
                <SettingChoice {...controls} divider icon="scale-outline" label="Weight unit" value={profile.units}
                  options={['kg', 'lb'] as const} onSelect={units => form.edit({ units })} />
              </>
            ) : (
              <View className="p-4">
                {form.error ? <Action label="Retry loading profile" disabled={busy} onPress={form.retry} />
                  : <ActivityIndicator accessibilityLabel="Loading profile" color={colors.accent} />}
              </View>
            )}
          </SettingsGroup>
          {profile && (
            <SettingsGroup title="Workout preferences">
              <SettingChoice {...controls} icon="barbell-outline" label="Workout split" value={profile.split_type}
                options={['Push/Pull/Legs', 'Upper/Lower', 'Full Body', 'Bro Split', 'Custom Split']}
                onSelect={split_type => form.edit({ split_type })} />
              <SettingChoice {...controls} divider icon="calendar-outline" label="Weekly goal" value={profile.weekly_goal}
                options={[1, 2, 3, 4, 5, 6, 7]} format={days => days === 1 ? '1 day/week' : days + ' days/week'}
                onSelect={weekly_goal => form.edit({ weekly_goal })} />
              <SettingChoice {...controls} divider icon="timer-outline" label="Default rest" value={profile.rest_seconds}
                options={[15, 30, 45, 60, 90, 120, 180, 240, 300]} format={duration}
                onSelect={rest_seconds => form.edit({ rest_seconds })} />
            </SettingsGroup>
          )}
          {(form.error || form.saved) && (
            <Text accessibilityRole="alert" className="text-center font-medium"
              style={{ color: form.error ? colors.error : colors.accent }}>{form.error || 'Settings saved.'}</Text>
          )}
          {profile && (form.editing ? (
            <View className="flex-row items-stretch gap-3">
              <Pressable accessibilityRole="button" disabled={busy} onPress={form.cancel}
                className="flex-1 items-center justify-center rounded-xl border px-2 py-3 active:opacity-60"
                style={{ backgroundColor: colors.card, borderColor: colors.border }}>
                <Text className="text-base font-semibold" style={{ color: colors.text }}>Cancel</Text>
              </Pressable>
              <View style={{ flex: 1.6 }}>
                <Action label={form.saving ? 'Saving…' : 'Save changes'} disabled={busy} onPress={form.save} />
              </View>
            </View>
          ) : (
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => form.edit({})}
              className="min-h-[44px] flex-row items-center justify-center gap-2 rounded-xl border p-3 active:opacity-60"
              style={{ borderColor: colors.accent, backgroundColor: colors.accent + '0D' }}>
              <Ionicons name="create-outline" size={20} color={colors.accent} />
              <Text className="text-base font-semibold" style={{ color: colors.accent }}>Edit</Text>
            </Pressable>
          ))}
          <SettingsGroup title="Set logging · this device">
            <SettingRow icon="sparkles-outline" label="Smart Suggestions">
              <Toggle label="Smart Suggestions" value={logging.suggestions} disabled={busy} onChange={logging.setSuggestions} />
            </SettingRow>
            {profile && <SettingChoice divider editing disabled={busy || form.editing} icon="barbell-outline"
              label="Dumbbell increment" options={increments[profile.units]}
              value={logging.steps[`dumbbell.${profile.units}`] ?? standardStep[profile.units]}
              format={step => step + ' ' + profile.units}
              onSelect={step => logging.setStep('dumbbell', profile.units, step)} />}
          </SettingsGroup>
          <NotificationSettings />
          <Appearance disabled={busy} />
          <SettingsGroup title="Legal">
            {(['privacy','medical'] as const).map(page => (
              <Link key={page} href={page === 'privacy' ? '/privacy' : '/medical'} asChild>
                <Pressable accessibilityRole="link" className="min-h-14 flex-row items-center gap-2 px-4 py-3">
                  <Text className="flex-1 text-base font-semibold" style={{ color:colors.text }}>{legal[page].title}</Text>
                  <Ionicons name="chevron-forward" color={colors.accent} size={20} />
                </Pressable>
              </Link>
            ))}
          </SettingsGroup>
          <SettingsGroup title="Account">
            <AccountHeader email={session?.user.email ?? ''} />
            <DeleteAccount disabled={busy || form.editing} />
          </SettingsGroup>
          {!!logoutError && <Text accessibilityRole="alert" style={{ color: colors.error }}>{logoutError}</Text>}
          <Action destructive label={leaving ? 'Signing out…' : 'Sign out'} disabled={busy} onPress={signOut} />
          <Text className="text-center text-sm" style={{ color: colors.muted }}>
            SweatSmart {Updates.runtimeVersion ?? "Dev"}
            {Updates.updateId && !Updates.isEmbeddedLaunch ? " · Update " + Updates.updateId.slice(0, 8) : ""}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
