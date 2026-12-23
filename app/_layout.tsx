import { useReducedMotion } from 'react-native-reanimated'
import * as SplashScreen from 'expo-splash-screen'
import { useFonts } from 'expo-font'
import { displayFont } from '../components/Brand'
import { Launch } from '../components/Launch'
import { SetupGate } from '../components/SetupGate'
import { NotificationProvider } from '../lib/notifications'
import { SyncProvider } from '../lib/sync'
import { GoalProvider } from '../lib/goalState'
import '../global.css'
import { Stack } from 'expo-router'
import { useEffect, useState } from 'react'
import { AppState, Text, View } from 'react-native'
import type { Session } from '@supabase/supabase-js'
import { AuthContext, client } from '../lib/auth'
import { WorkoutProvider } from '../lib/activeWorkout'
import { AppTheme, useTheme } from '../lib/theme'

// Register before React renders, including on cold starts from a deep link.
void SplashScreen.preventAutoHideAsync().catch(() => {})

export default function RootLayout() {
  return <AppTheme><Routes /></AppTheme>
}

function Routes() {
  const [fontsReady, fontError] = useFonts(displayFont)
  // Wait for INITIAL_SESSION before deciding which screens are available.
  const [session, setSession] = useState<Session | null>()

  useEffect(() => {
    if (!client) return
    const { auth } = client
    const { data } = auth.onAuthStateChange((_, next) => setSession(next))
    function refresh(state: typeof AppState.currentState) {
      if (state === 'active') void auth.startAutoRefresh()
      else void auth.stopAutoRefresh()
    }
    refresh(AppState.currentState)
    const listener = AppState.addEventListener('change', refresh)
    return () => {
      listener.remove()
      data.subscription.unsubscribe()
      void auth.stopAutoRefresh()
    }
  }, [])

  if ((!fontsReady && !fontError) || (client && session === undefined)) return null
  return (
    <Launch>
      <Destination session={session ?? null} />
    </Launch>
  )
}

function Destination({ session }: { session: Session | null }) {
  const reduced = useReducedMotion()
  const { colors } = useTheme()
  if (!client) {
    return (
      <View style={{ backgroundColor: colors.background }} className="flex-1 items-center justify-center px-7">
        <Text className="text-center text-base" style={{ color: colors.text }}>
          Set the Supabase URL and public key in .env using .env.example, then restart Expo.
        </Text>
      </View>
    )
  }

  return (
    <AuthContext.Provider value={{ client, session }}>
      <SetupGate key={session?.user.id}>
        <WorkoutProvider key={session?.user.id}>
          <NotificationProvider>
            <GoalProvider><SyncProvider>
              <Stack screenOptions={{ headerShown: false, animation: reduced ? 'none' : 'default' }}>
                <Stack.Protected guard={!!session}>
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="privacy" />
                  <Stack.Screen name="medical" />
                  <Stack.Screen name="history" />
                  <Stack.Screen name="recap" />
                  <Stack.Screen name="records" />
                  <Stack.Screen name="progress" />
                  <Stack.Screen name="goals" />
                  <Stack.Screen name="recovery" />
                  <Stack.Screen name="workout" />
                  <Stack.Screen name="exercise" />
                  <Stack.Screen name="rest" options={{ gestureEnabled: false, animation: reduced ? 'none' : 'fade' }} />
                </Stack.Protected>
                <Stack.Protected guard={!session}>
                  <Stack.Screen name="login" />
                </Stack.Protected>
              </Stack>
            </SyncProvider></GoalProvider>
          </NotificationProvider>
        </WorkoutProvider>
      </SetupGate>
    </AuthContext.Provider>
  )
}
