import Animated, { useReducedMotion, ZoomIn } from 'react-native-reanimated'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Text, View } from 'react-native'
import { Score, Track } from './Brand'
import { GoalRing } from './GoalRing'
import { trainingWeek } from '../lib/consistency'
import { useTheme } from '../lib/theme'

export function TrainingWeek({ days, goal, today, historical = false }: { historical?: boolean; days: string[]; goal: number | null; today: string }) {
  const { ink } = useTheme()
  const reduced = useReducedMotion()
  const week = trainingWeek(days, today)
  const count = week.filter(day => day.trained).length
  return (
    <View className="gap-4 overflow-hidden rounded-3xl px-4 py-5" style={{ backgroundColor: ink.forest }}>
      <Track />
      <View className="flex-row items-center justify-between gap-2 px-1">
        <View className="flex-1">
          <Score label={historical ? 'Training days' : 'Days this week'} value={count} total={goal} />
          {!!goal && count >= goal && <Text className="font-bold" style={{ color: ink.mint }}>Goal met</Text>}
        </View>
        {!!goal && <GoalRing progress={count / goal} />}
      </View>
      <View className="flex-row gap-1">
        {week.map(({ key, trained }, index) => (
          <View key={key} className="flex-1 items-center gap-2" accessible
            accessibilityLabel={[key, key === today && !historical && 'today', trained && 'trained'].filter(Boolean).join(', ')}>
            <Text className="text-xs font-bold" style={{ color: key === today && !historical ? ink.mint : ink.white }}>
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][index]}
            </Text>
            <View className="aspect-square w-full max-w-9 items-center justify-center rounded-full border"
              style={{ backgroundColor: trained ? ink.mint : ink.shadow,
                borderColor: key === today && !historical ? ink.white : trained ? ink.mint : ink.shadow }}>
              {trained ? (
                <Animated.View entering={reduced ? undefined : ZoomIn.delay(35 * index).springify().damping(14)}>
                  <Ionicons name="checkmark" size={19} color={ink.deep} />
                </Animated.View>
              ) : (
                <Text maxFontSizeMultiplier={1.2} className="text-sm font-semibold" style={{ color: ink.white }}>
                  {Number(key.slice(-2))}
                </Text>
              )}
            </View>
          </View>
        ))}
      </View>
    </View>
  )
}
