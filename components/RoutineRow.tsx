import { Disclosure, DisclosureArrow } from './Disclosure'
import { MotionButton } from './Motion'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useState, type ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import { targetText, type Routine } from '../lib/routines'
import { useTheme } from '../lib/theme'
import type { Exercise } from '../lib/workout'

export function RoutineRow({ routine, exercises, onStart, children }: {
  routine: Routine; exercises: Exercise[]; onStart: () => void; children?: ReactNode
}) {
  const { colors } = useTheme()
  const [open, setOpen] = useState(false)
  const { items, name } = routine
  const sets = items.reduce((n, t) => n + t.target_sets, 0)
  const summary = items.length + (items.length === 1 ? ' exercise' : ' exercises') + ' · ' + sets + (sets === 1 ? ' set' : ' sets')
  return (
    <View>
      <View className="flex-row items-center gap-3">
        <Pressable accessibilityRole="button" accessibilityLabel={'Preview ' + name + ', ' + summary}
          accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)}
          className="min-h-[56px] flex-1 flex-row items-center gap-2 py-3">
          <View className="flex-1 gap-1">
            <Text className="text-base font-bold" style={{ color: colors.text }}>{name}</Text>
            <Text className="text-sm" style={{ color: colors.muted }}>{summary}</Text>
          </View>
          <DisclosureArrow open={open} />
        </Pressable>
        <MotionButton compact accessibilityRole="button" accessibilityLabel={'Start ' + name} disabled={!items.length}
          onPress={onStart} className="h-[44px] w-[44px] items-center justify-center rounded-full disabled:opacity-50"
          style={{ backgroundColor: colors.accent }}>
          <Ionicons name="play" size={19} color={colors.onAccent} />
        </MotionButton>
      </View>
      <Disclosure open={open}>
        <View className="mb-2 gap-3 rounded-xl p-3" style={{ backgroundColor: colors.background }}>
          {items.map((target, i) => (
            <View key={target.exercise_id} className="gap-1">
              <Text className="font-semibold" style={{ color: colors.text }}>
                {i + 1}. {exercises.find(e => e.id === target.exercise_id)?.name ?? 'Unavailable exercise'}
              </Text>
              <Text style={{ color: colors.muted }}>{targetText(target)}</Text>
            </View>
          ))}
          {children}
        </View>
      </Disclosure>
    </View>
  )
}
