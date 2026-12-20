import Ionicons from '@expo/vector-icons/Ionicons'
import { useMemo, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { suggestedRoutines, type SuggestedRoutine } from '../lib/routineTemplates'
import { useTheme } from '../lib/theme'
import type { Exercise } from '../lib/workout'

type Props = {
  split: string | null
  exercises: Exercise[]
  onStart: (routine: SuggestedRoutine) => void
}

export function SuggestedRoutines({ split, exercises, onStart }: Props) {
  const { colors } = useTheme()
  const [expanded, setExpanded] = useState(false)
  const routines = useMemo(() => suggestedRoutines(split, exercises), [split, exercises])
  if (!routines.length) {
    return <Text style={{ color: colors.muted }}>No complete plans for this split in your exercise library. You can build one in My routines.</Text>
  }
  const shown = expanded ? routines : routines.slice(0, 3)
  return (
    <View>
      <Text className="pb-1 text-sm font-medium" style={{ color: colors.muted }}>
        {split && split !== 'Custom Split' ? split : 'All workout types'} · Tap to start
      </Text>
      {shown.map((routine, index) => {
        const summary = routine.items.length + ' exercises · ' + routine.sets + ' sets'
        return (
          <Pressable key={routine.name} accessibilityRole="button" accessibilityLabel={'Start ' + routine.name + ', ' + summary}
            onPress={() => onStart(routine)} className="min-h-[56px] flex-row items-center gap-3 py-3 active:opacity-60"
            style={{ borderTopWidth: index ? StyleSheet.hairlineWidth : 0, borderColor: colors.border }}>
            <View className="flex-1 gap-1">
              <Text className="text-base font-bold" style={{ color: colors.text }}>{routine.name}</Text>
              <Text className="text-sm" style={{ color: colors.muted }}>{summary}</Text>
            </View>
            <View className="h-[44px] w-[44px] items-center justify-center rounded-full" style={{ backgroundColor: colors.accent }}>
              <Ionicons name="play" size={19} color={colors.onAccent} />
            </View>
          </Pressable>
        )
      })}
      {routines.length > 3 && (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)}
          className="min-h-[44px] flex-row items-center justify-center gap-2">
          <Text className="shrink font-semibold" style={{ color: colors.accent }}>
            {expanded ? 'Show fewer' : 'Show all ' + routines.length + ' routines'}
          </Text>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={colors.accent} />
        </Pressable>
      )}
    </View>
  )
}
