import Animated, { ZoomIn } from 'react-native-reanimated'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Text, View } from 'react-native'
import { trainingWeek } from '../lib/consistency'
import { useTheme } from '../lib/theme'

export function TrainingWeek({ days, goal, today, historical = false }: { historical?: boolean; days: string[]; goal: number | null; today: string }) {
  const { ink } = useTheme()
  const week = trainingWeek(days, today)
  const count = week.filter(day => day.trained).length
  return (
    <View className="gap-4 rounded-3xl px-4 py-5" style={{ backgroundColor: ink.forest }}>
      <View className="flex-row flex-wrap items-center justify-between gap-2 px-1">
        <Text className="text-xl font-bold" style={{ color: ink.white }}>{historical ? 'Training days' : 'This week'}</Text>
        <Text className="font-semibold" style={{ color: ink.mint }}>
          {goal && count >= goal ? 'Goal met · ' : ''}
          {count}{goal ? ' / ' + goal : ''} {(goal ?? count) === 1 ? 'day' : 'days'}
        </Text>
      </View>
      <View className="flex-row">
        {week.map(({ key, trained }, index) => (
          <View key={key} className="flex-1 items-center gap-2" accessible
            accessibilityLabel={[key, key === today && !historical && 'today', trained && 'trained'].filter(Boolean).join(', ')}>
            <Text className="text-xs font-semibold" style={{ color: key === today && !historical ? ink.mint : ink.soft }}>
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][index]}
            </Text>
            <View className="aspect-square w-full max-w-9 items-center justify-center rounded-full border"
              style={{ backgroundColor: trained ? ink.mint : ink.shadow,
                borderColor: key === today && !historical ? ink.white : trained ? ink.mint : ink.shadow }}>
              {trained ? (
                <Animated.View entering={ZoomIn.delay(35 * index).springify().damping(14)}>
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
