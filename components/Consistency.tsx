import { useState } from 'react'
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { dayKey } from '../lib/dates'
import { consistency } from '../lib/consistency'
import { useTheme } from '../lib/theme'

export function Consistency({ days, goal, selected, onSelect }: {
  days: string[]; goal: number; selected?: string; onSelect?: (day:string) => void
}) {
  const { colors } = useTheme()
  const { width } = useWindowDimensions()
  const [availableWidth, resize] = useState(0)
  const [offset, setOffset] = useState(0)
  const now = new Date()
  const today = dayKey(now)
  const { count, streak, status } = consistency(days, today, goal)
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  const month = dayKey(first).slice(0, 7)
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  function arrow(direction: -1 | 1) {
    const disabled = direction === 1 && offset === 0
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={direction === 1 ? 'Next month' : 'Previous month'}
        disabled={disabled} onPress={() => setOffset(offset + direction)} className="h-[44px] w-[44px] items-center justify-center">
        <Ionicons name={direction === 1 ? 'chevron-forward' : 'chevron-back'} size={20}
          color={disabled ? colors.border : colors.accent} />
      </Pressable>
    )
  }
  return (
    <>
      {!onSelect && <View className="flex-row flex-wrap justify-between gap-2">
        <Text className="font-semibold" style={{ color: colors.text }}>This week · {count}/{goal} days</Text>
        <Text className="font-semibold" style={{ color: colors.accent }}>{streak} {streak === 1 ? 'week' : 'weeks'} in a row</Text>
      </View>}
      <View className="flex-row items-center justify-between">
        {arrow(-1)}
        <Text className="shrink text-center font-bold" style={{ color: colors.text }}>
          {first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </Text>
        {arrow(1)}
      </View>
      <ScrollView horizontal style={{ flexGrow: 0, marginHorizontal: onSelect && width < 360 ? -16 : 0 }}
        onLayout={event => resize(event.nativeEvent.layout.width)}>
        <View className="flex-row flex-wrap" style={{ width: Math.max(availableWidth, onSelect ? 310 : 224) }}>
          {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
            <Text key={d} className="pb-2 text-center" style={{ width: '14.28%', color: colors.muted }}>{d}</Text>
          ))}
          {Array.from({ length: first.getDay() + length }, (_, i) => {
            const day = i - first.getDay() + 1
            const key = month + '-' + String(day).padStart(2, '0')
            const state = day > 0 ? status(key) : 'open'
            const fill = state === 'trained' ? colors.accent : !onSelect && state === 'rest' ? colors.support : null
            const label = state === 'trained' ? 'workout' : state === 'rest' ? 'rest day' : state === 'missed' ? 'missed day' : ''
            return (
              <View key={i} style={{ padding: onSelect ? 0 : 2, width: '14.28%' }}>
                {day > 0 && (
                  <Pressable disabled={!onSelect || key > today} accessibilityRole={onSelect ? 'button' : undefined}
                    accessibilityLabel={state === 'trained' || !onSelect ? key + ' ' + label : key}
                    accessibilityState={{ selected:selected === key }} onPress={() => onSelect?.(key)}
                    style={{ minHeight: onSelect ? 44 : undefined, justifyContent: 'center',
                      borderWidth: 2, borderRadius: 9, borderColor: selected === key ? colors.text : colors.card }}>
                    <Text className="rounded-md py-2 text-center"
                      style={{ color: fill ? colors.onAccent : colors.text, backgroundColor: fill ?? colors.background }}>
                      {day}
                    </Text>
                  </Pressable>
                )}
              </View>
            )
          })}
        </View>
      </ScrollView>
    </>
  )
}
