import { useState } from 'react'
import { ActivityIndicator, ScrollView, Switch, Text, Pressable, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../../lib/auth'
import { useTheme } from '../../lib/theme'
import { useProfile } from '../../lib/useProfile'
import { Action } from '../../components/Action'
import { Choices } from '../../components/Choices'
import { Section } from '../../components/Section'

export default function Settings() {
  const { session } = useAuth()
  return session ? <SettingsForm key={session.user.id} userId={session.user.id} /> : null
}

function SettingsForm({ userId }: { userId: string }) {
  const { client, session } = useAuth()
  const { colors, dark, toggle } = useTheme()
  const form = useProfile(userId)
  const { profile } = form
  const [leaving, setLeaving] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const busy = leaving || form.saving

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
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-6 px-5 py-6">
        <Text accessibilityRole="header" className="text-3xl font-bold" style={{ color: colors.text }}>Settings</Text>
        <Section title="Profile">
          <View>
            <Text style={{ color: colors.muted }}>Signed in as</Text>
            <Text className="text-base font-semibold" style={{ color: colors.text }}>{session?.user.email}</Text>
          </View>
          {!profile && !!form.error && <Text accessibilityRole="alert" style={{ color: colors.error }}>{form.error}</Text>}
          {!profile ? form.error ? (
            <Action label="Retry loading profile" disabled={busy} onPress={form.retry} />
          ) : (
            <ActivityIndicator accessibilityLabel="Loading profile" color={colors.accent} />
          ) : form.editing ? (
            <>
              <Choices label="Sex" options={['Female', 'Male', 'Other', 'Prefer not to say']}
                value={profile.sex} disabled={busy} onSelect={sex => form.edit({ sex })} />
              <Choices label="Weight unit" options={['kg', 'lb'] as const}
                value={profile.units} disabled={busy} onSelect={units => form.edit({ units })} />
            </>
          ) : (
            <>
              <Text style={{ color: colors.text }}>Sex: {profile.sex ?? 'Not set'}</Text>
              <Text style={{ color: colors.text }}>Weight unit: {profile.units}</Text>
            </>
          )}
        </Section>
        {profile && (
          <Section title="Workout preferences">
            {form.editing ? (
              <>
                <Choices label="Workout split" disabled={busy} value={profile.split_type}
                  options={['Push/Pull/Legs', 'Upper/Lower', 'Full Body', 'Bro Split', 'Custom Split']}
                  onSelect={split_type => form.edit({ split_type })} />
                <Choices label="Default rest between sets" disabled={busy} value={profile.rest_seconds + 's'}
                  options={['15s', '30s', '45s', '60s', '90s', '120s', '180s', '240s', '300s']}
                  onSelect={option => form.edit({ rest_seconds: parseInt(option, 10) })} />
              </>
            ) : (
              <>
                <Text style={{ color: colors.text }}>Workout split: {profile.split_type ?? 'Not set'}</Text>
                <Text style={{ color: colors.text }}>Default rest: {profile.rest_seconds}s</Text>
              </>
            )}
          </Section>
        )}
        {profile && (
          <View className="gap-3">
            {!!form.error && <Text accessibilityRole="alert" style={{ color: colors.error }}>{form.error}</Text>}
            {form.saved && <Text accessibilityRole="alert" style={{ color: colors.accent }}>Profile saved.</Text>}
            {form.editing ? (
              <>
                <Action label={form.saving ? 'Saving…' : 'Save changes'} disabled={busy} onPress={form.save} />
                <Pressable accessibilityRole="button" disabled={busy} onPress={form.cancel} className="items-center p-3">
                  <Text style={{ color: colors.muted }}>Cancel</Text>
                </Pressable>
              </>
            ) : <Action label="Edit" disabled={busy} onPress={() => form.edit({})} />}
          </View>
        )}
        <Section title="Appearance">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-semibold" style={{ color: colors.text }}>Dark mode</Text>
            <Switch accessibilityLabel="Dark mode" value={dark} onValueChange={toggle}
              trackColor={{ false: colors.border, true: colors.accent }} thumbColor={colors.onAccent} />
          </View>
        </Section>
        <Section title="Account">
          {!!logoutError && <Text accessibilityRole="alert" style={{ color: colors.error }}>{logoutError}</Text>}
          <Action destructive label={leaving ? 'Signing out…' : 'Sign out'} disabled={busy} onPress={signOut} />
        </Section>
      </ScrollView>
    </SafeAreaView>
  )
}
