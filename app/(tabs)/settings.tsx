import { useState } from 'react'
import { ActivityIndicator, ScrollView, Switch, Text, TextInput, View } from 'react-native'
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
          ) : (
            <>
              <View className="gap-2">
                <Text className="font-semibold" style={{ color: colors.text }}>Bodyweight ({profile.units})</Text>
                <TextInput
                  accessibilityLabel={`Bodyweight in ${profile.units}`}
                  value={form.weight}
                  onChangeText={form.changeWeight}
                  editable={!busy}
                  keyboardType="decimal-pad"
                  keyboardAppearance={dark ? 'dark' : 'light'}
                  placeholder={profile.units === 'kg' ? 'e.g. 70' : 'e.g. 154.32'}
                  placeholderTextColor={colors.muted}
                  className="rounded-xl border p-3 text-lg"
                  style={{ color: colors.text, borderColor: colors.border, backgroundColor: colors.background }}
                />
              </View>
              <Choices label="Sex" options={['Female', 'Male', 'Other', 'Prefer not to say']}
                value={profile.sex} disabled={busy} onSelect={sex => form.edit({ sex })} />
              <Choices label="Weight unit" options={['kg', 'lb'] as const}
                value={profile.units} disabled={busy} onSelect={form.changeUnit} />
            </>
          )}
        </Section>
        {profile && (
          <Section title="Workout preferences">
            <Choices label="Workout split" disabled={busy} value={profile.split_type}
              options={['Push/Pull/Legs', 'Upper/Lower', 'Full Body', 'Bro Split', 'Custom Split']}
              onSelect={split_type => form.edit({ split_type })} />
          </Section>
        )}
        <Section title="Appearance">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-semibold" style={{ color: colors.text }}>Dark mode</Text>
            <Switch accessibilityLabel="Dark mode" value={dark} onValueChange={toggle}
              trackColor={{ false: colors.border, true: colors.accent }} thumbColor={colors.onAccent} />
          </View>
        </Section>
        <Section title="Account">
          {profile && !!form.error && <Text accessibilityRole="alert" style={{ color: colors.error }}>{form.error}</Text>}
          {form.saved && <Text accessibilityRole="alert" style={{ color: colors.accent }}>Profile saved.</Text>}
          {profile && <Action label={form.saving ? 'Saving…' : 'Save changes'} disabled={busy} onPress={form.save} />}
          {!!logoutError && <Text accessibilityRole="alert" style={{ color: colors.error }}>{logoutError}</Text>}
          <Action secondary label={leaving ? 'Signing out…' : 'Sign out'} disabled={busy} onPress={signOut} />
        </Section>
      </ScrollView>
    </SafeAreaView>
  )
}
