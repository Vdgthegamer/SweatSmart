import { useState } from 'react'
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { dayKey } from '../lib/dates'
import { calendarDay } from '../lib/schedule'
import { consistency } from '../lib/consistency'
import { useTheme } from '../lib/theme'

export function Consistency({ days, goal, selected, onSelect, plans }: {
  plans?: Map<number,string>; days: string[]; goal: number; selected?: string; onSelect?: (day:string) => void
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
  function changeMonth(next:number) {
    setOffset(next)
    onSelect?.(next === 0 ? today : dayKey(new Date(now.getFullYear(), now.getMonth()+next, 1)))
  }
  function arrow(direction: -1 | 1) {
    const disabled = !onSelect && direction === 1 && offset === 0
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={direction === 1 ? 'Next month' : 'Previous month'}
        disabled={disabled} onPress={() => changeMonth(offset + direction)} className="h-[44px] w-[44px] items-center justify-center">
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
      {onSelect && <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text className="font-semibold" style={{color:colors.accent}}>● Trained</Text>
        <Text style={{color:colors.support}}>○ Scheduled</Text>
        <Text style={{color:colors.muted}}>– Rest</Text>
        <Pressable accessibilityRole="button" className="min-h-12 justify-center px-2" onPress={()=>changeMonth(0)}>
          <Text className="font-bold" style={{color:colors.accent}}>Today</Text>
        </Pressable>
      </View>}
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
            const planned = plans && key >= today && state !== 'trained' && plans.has(i%7)
            const rest = state === 'rest' || (plans && key >= today && !planned && state !== 'trained')
            const fill = state === 'trained' ? colors.accent : !onSelect && rest ? colors.support : null
            const label = state === 'trained' ? 'workout' : state === 'rest' ? 'rest day' : state === 'missed' ? 'missed day' : ''
            return (
              <View key={i} style={{ padding: onSelect ? 0 : 2, width: '14.28%' }}>
                {day > 0 && (
                  <Pressable disabled={!onSelect} accessibilityRole={onSelect ? 'button' : undefined}
                    accessibilityLabel={key + ' ' + (plans && key >= today ? calendarDay(key,today,state==='trained',plans.get(i%7)) : label)}
                    accessibilityState={{ selected:selected === key }} onPress={() => onSelect?.(key)}
                    style={{ minHeight: onSelect ? 46 : undefined, justifyContent: 'center',
                      borderWidth: 2, borderRadius: 14, borderColor: selected === key ? colors.text : planned ? colors.support : colors.background }}>
                    <Text className="rounded-xl py-2 text-center"
                      style={{ color: fill ? colors.onAccent : colors.text, backgroundColor: fill ?? (onSelect ? colors.card : colors.background) }}>
                      {day}
                    </Text>
                    {onSelect && rest && <View className="absolute bottom-1 h-0.5 w-3 self-center" style={{backgroundColor:colors.muted}} />}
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
