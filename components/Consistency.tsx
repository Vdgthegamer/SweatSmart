import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { dayKey } from '../lib/dates'
import { streaks } from '../lib/training'
import { useTheme } from '../lib/theme'

export function Consistency({ days }: { days: string[] }) {
  const { colors } = useTheme()
  const [offset, setOffset] = useState(0)
  const now = new Date()
  const today = dayKey(now)
  const { current, best } = streaks(days, today)
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  const month = dayKey(first).slice(0, 7)
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const counts = new Map<string, number>()
  for (const day of days) {
    if (day.startsWith(month) && day <= today) counts.set(day, (counts.get(day) ?? 0) + 1)
  }
  function arrow(direction: -1 | 1) {
    const disabled = direction === 1 && offset === 0
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={direction === 1 ? 'Next month' : 'Previous month'}
        disabled={disabled} onPress={() => setOffset(offset + direction)} className="p-3">
        <Ionicons name={direction === 1 ? 'chevron-forward' : 'chevron-back'} size={20}
          color={disabled ? colors.border : colors.accent} />
      </Pressable>
    )
  }
  return (
    <>
      <Text style={{ color: colors.text }}>Day streak · {current} current · {best} best</Text>
      <View className="flex-row items-center justify-between">
        {arrow(-1)}
        <Text className="font-bold" style={{ color: colors.text }}>
          {first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </Text>
        {arrow(1)}
      </View>
      <View className="flex-row flex-wrap">
        {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
          <Text key={d} className="pb-2 text-center" style={{ width: '14.28%', color: colors.muted }}>{d}</Text>
        ))}
        {Array.from({ length: first.getDay() + length }, (_, i) => {
          const day = i - first.getDay() + 1
          const key = month + '-' + String(day).padStart(2, '0')
          const n = counts.get(key) ?? 0
          return (
            <View key={i} className="p-0.5" style={{ width: '14.28%' }}>
              {day > 0 && (
                <Text accessibilityLabel={key + ', ' + n + ' workouts'} className="rounded-md py-2 text-center"
                  style={{ color: n > 1 ? colors.onAccent : colors.text,
                    backgroundColor: n > 1 ? colors.accent : n ? colors.accent + '45' : colors.background }}>
                  {day}
                </Text>
              )}
            </View>
          )
        })}
      </View>
      <Text style={{ color: colors.muted }}>{counts.size} active days · Light green = 1 workout, solid = 2+</Text>
    </>
  )
}
