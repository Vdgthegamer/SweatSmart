import { useState } from 'react'
import { Text, View } from 'react-native'
import { useAuth } from '../../lib/auth'
import { Action } from '../../components/Action'

export default function Settings() {
  const { client, session } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function signOut() {
    setBusy(true)
    setError('')
    try {
      const result = await client.auth.signOut({ scope: 'local' })
      if (result.error) setError(result.error.message)
    } catch {
      setError('Unable to sign out. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  if (!session) return null

  return (
    <View className="flex-1 justify-center gap-5 bg-slate-50 px-7">
      <Text className="text-3xl font-bold text-slate-950">Settings</Text>
      <Text className="text-base text-slate-700">Signed in as {session.user.email}</Text>
      {error && <Text accessibilityRole="alert" className="text-red-700">{error}</Text>}
      <Action label={busy ? 'Signing out…' : 'Sign out'} disabled={busy} onPress={signOut} />
    </View>
  )
}
