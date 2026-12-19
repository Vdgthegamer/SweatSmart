import { useEffect, useState } from 'react'
import { AppState, Pressable, Text, View } from 'react-native'
import { useActiveWorkout } from '../lib/activeWorkout'
import { useTheme } from '../lib/theme'
import { clock, elapsedSeconds, remainingSeconds } from '../lib/workoutSession'
import { StorageWarning } from './StorageWarning'

export function WorkoutTimers() {
  const { draft, adjust } = useActiveWorkout()
  const { colors } = useTheme()
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const tick = () => setNow(Date.now())
    const interval = setInterval(tick, 500)
    const listener = AppState.addEventListener('change', tick)
    return () => {
      clearInterval(interval)
      listener.remove()
    }
  }, [])
  if (!draft) return null
  const rest = remainingSeconds(draft.restUntil, now)
  return (
    <View className="border-b px-5 py-2" style={{ backgroundColor: colors.card, borderColor: colors.border }}>
      <View className="flex-row items-center justify-between">
        <Text className="font-semibold" style={{ color: colors.muted }}>Workout time</Text>
        <Text className="text-lg font-bold" style={{ color: colors.text, fontVariant: ['tabular-nums'] }}>
          {clock(elapsedSeconds(draft.startedAt, now))}
        </Text>
      </View>
      {rest > 0 && (
        <View className="mt-1 flex-row flex-wrap items-center justify-between gap-1">
          <Text className="text-lg font-bold" style={{ color: colors.accent, fontVariant: ['tabular-nums'] }}>
            Rest {clock(rest)}
          </Text>
          {([-15, 15, 'skip'] as const).map(action => (
            <Pressable key={action} accessibilityRole="button" onPress={() => adjust(action)}
              accessibilityLabel={action === 'skip' ? 'Skip rest' : action === 15 ? 'Add 15 seconds' : 'Subtract 15 seconds'}
              className="min-h-11 min-w-12 items-center justify-center rounded-xl px-2"
              style={{ backgroundColor: colors.background }}>
              <Text className="font-semibold" style={{ color: colors.accent }}>
                {action === 'skip' ? 'Skip' : action === 15 ? '+15s' : '−15s'}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
      <StorageWarning />
    </View>
  )
}
