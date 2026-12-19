import Ionicons from '@expo/vector-icons/Ionicons'
import * as Haptics from 'expo-haptics'
import { useEffect } from 'react'
import { Text, View } from 'react-native'
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated'
import { badgeColors, useTheme } from '../lib/theme'
import type { PersonalBest } from '../lib/highlights'
import { Burst, CountUp } from './Celebration'

export function RecordCelebration({ records, onEnd }: { records: PersonalBest[]; onEnd: () => void }) {
  const { colors } = useTheme()
  const first = records[0]
  useEffect(() => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})
    const timeout = setTimeout(onEnd, 2000)
    return () => clearTimeout(timeout)
  }, [onEnd])
  return (
    <View accessibilityRole="alert" className="items-center gap-3 px-4">
      <View className="h-32 w-32 items-center justify-center">
        <Burst kind="sparkles" delay={200} />
        <Animated.View entering={ZoomIn.springify().damping(10)}>
          <Ionicons name="trophy" size={82} color={badgeColors.metals.Gold[1]} />
        </Animated.View>
      </View>
      <Animated.View entering={FadeInUp.delay(150).duration(250)}>
        <Text className="text-center text-xl font-bold uppercase tracking-wider" style={{ color: colors.accent }}>
          New personal record
        </Text>
      </Animated.View>
      <Text className="text-center font-semibold" style={{ color: colors.muted }}>{first.name} · {first.metric}</Text>
      <CountUp from={first.previous} value={first.value} suffix={' ' + first.suffix} delay={350} />
      {records.slice(1).map(r => (
        <Text key={r.metric} style={{ color: colors.text }}>{r.metric} · {r.value} {r.suffix}</Text>
      ))}
    </View>
  )
}
