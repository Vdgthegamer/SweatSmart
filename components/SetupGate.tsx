import AsyncStorage from '@react-native-async-storage/async-storage'
import { useEffect, useState, type ReactNode } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import { useAuth } from '../lib/auth'
import type { SetupProfile } from '../lib/onboarding'
import { useTheme } from '../lib/theme'
import { Action } from './Action'
import { Onboarding } from './Onboarding'

export const completionKey = (id: string) => 'sweatsmart.setup.' + id

export function SetupGate({ children }: { children: ReactNode }) {
  const { session, client } = useAuth()
  const id = session?.user.id
  const { colors } = useTheme()
  const [profile, set] = useState<SetupProfile | null>()
  const [error, fail] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    if (!id) return
    const controller = new AbortController()
    const { signal } = controller
    const key = completionKey(id)
    async function load() {
      try {
        // A completed account can still resume a local draft without a network.
        if (await AsyncStorage.getItem(key).catch(() => null) === 'done') {
          if (!signal.aborted) set(null)
          return
        }
        const { data, error } = await client.from('profiles')
          .select('onboarding_completed,onboarding_step,units,sex,bodyweight_kg,split_type,weekly_goal')
          .eq('id',id).abortSignal(signal).single<SetupProfile>()
        if (signal.aborted) return
        if (error) throw error
        if (data.onboarding_completed) void AsyncStorage.setItem(key,'done').catch(() => {})
        set(data.onboarding_completed ? null : data)
      } catch { if (!signal.aborted) fail(true) }
    }
    void load()
    return () => controller.abort()
  }, [id,client,attempt])
  if (!id || profile === null) return children
  if (profile) return <Onboarding initial={profile} done={() => {
    void AsyncStorage.setItem(completionKey(id),'done').catch(() => {})
    set(null)
  }} />
  return (
    <View className="flex-1 justify-center gap-4 px-6" style={{ backgroundColor:colors.background }}>
      {error ? <>
        <Text accessibilityRole="alert" style={{ color:colors.error }}>Couldn’t load your setup. Check your connection.</Text>
        <Action label="Retry" disabled={false} onPress={() => { fail(false); retry(n => n+1) }} />
        <Action label="Sign out" disabled={false} onPress={() => client.auth.signOut({ scope:'local' })} />
      </> : <ActivityIndicator accessibilityLabel="Loading profile" color={colors.accent} />}
    </View>
  )
}
