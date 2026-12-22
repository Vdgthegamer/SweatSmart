import { WorkoutLoading } from '../components/StorageWarning'
import Animated, { FadeIn } from 'react-native-reanimated'
import { RecordCelebration } from '../components/RecordCelebration'
import { setRecords } from '../lib/highlights'
import { useFocusEffect, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { AppState, BackHandler, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Action } from '../components/Action'
import { useActiveWorkout } from '../lib/activeWorkout'
import { useTheme } from '../lib/theme'
import { workoutOptions } from '../lib/workout'
import { RestDial } from '../components/RestDial'
import { MotionButton } from '../components/Motion'

export default function Rest() {
  const { draft, adjust, history, newSet } = useActiveWorkout()
  const { colors } = useTheme()
  const router = useRouter()
  const deadline = draft?.restUntil
  const [now, setNow] = useState(Date.now)

  useFocusEffect(useCallback(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      adjust('skip')
      return true
    })
    return () => back.remove()
  }, [adjust]))

  useEffect(() => {
    if (draft === undefined) return
    if (deadline == null) {
      router.dismissTo(!draft ? '/' : workoutOptions(draft).active ? '/exercise' : '/workout')
      return
    }
    const tick = () => setNow(Date.now())
    const interval = setInterval(tick, 250)
    const listener = AppState.addEventListener('change', tick)
    return () => {
      clearInterval(interval)
      listener.remove()
    }
  }, [deadline, draft, router])

  const [shown, setShown] = useState(false)
  const end = useCallback(() => setShown(true), [])
  const wins = useMemo(() => {
    if (!draft || !newSet || shown || !deadline) return []
    const block = workoutOptions(draft).active
    return block ? setRecords(block, draft, history).filter(r => r.index === block.sets.length - 1) : []
  }, [draft, newSet, history, shown, deadline])
  if (draft === undefined) return <WorkoutLoading />
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar hidden />
      <ScrollView contentContainerClassName="grow items-center justify-center px-6 py-5">
        {wins.length ? <RecordCelebration records={wins} onEnd={end} /> : (
          <Animated.View entering={FadeIn.duration(200)} style={{ width: '100%', maxWidth: 384, gap: 16 }}>
            <RestDial deadline={deadline ?? now} now={now}
              startedAt={draft?.restStartedAt ?? (deadline ?? now) - (draft?.restSeconds ?? 0) * 1000} />
            <View className="flex-row gap-4">
              {([-15, 15] as const).map(seconds => (
                <MotionButton grow key={seconds} accessibilityRole="button" onPress={() => adjust(seconds)}
                  accessibilityLabel={seconds > 0 ? 'Add 15 seconds' : 'Subtract 15 seconds'}
                  className="min-h-[48px] items-center justify-center rounded-xl border py-4 active:opacity-70"
                  style={{ backgroundColor: colors.card, borderColor: colors.border }}>
                  <Text className="text-xl font-bold" style={{ color: colors.accent }}>
                    {seconds > 0 ? '+15s' : '−15s'}
                  </Text>
                </MotionButton>
              ))}
            </View>
            <Action label="Skip" disabled={deadline == null} onPress={() => adjust('skip')} />
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
