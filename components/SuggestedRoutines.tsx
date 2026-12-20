import { RoutineEditor } from './RoutineEditor'
import type { Routine } from '../lib/routines'
import { RoutineRow } from './RoutineRow'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useMemo, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { copyTemplate, suggestedRoutines, type SuggestedRoutine } from '../lib/routineTemplates'
import { useTheme } from '../lib/theme'
import type { Exercise } from '../lib/workout'

type Props = {
  split: string | null
  exercises: Exercise[]
  onSaved: () => void
  onStart: (routine: SuggestedRoutine) => void
}

export function SuggestedRoutines({ split, exercises, onStart, onSaved }: Props) {
  const { colors } = useTheme()
  const [copy, customize] = useState<Routine>()
  const [expanded, setExpanded] = useState(false)
  const routines = useMemo(() => suggestedRoutines(split, exercises), [split, exercises])
  if (!routines.length) {
    return <Text style={{ color: colors.muted }}>No complete plans for this split in your exercise library. You can build one in My routines.</Text>
  }
  const shown = expanded ? routines : routines.slice(0, 3)
  return (
    <View>
      <Text className="pb-1 text-sm font-medium" style={{ color: colors.muted }}>
        {split && split !== 'Custom Split' ? split : 'All workout types'} · Tap a routine to preview
      </Text>
      {shown.map((routine, index) => (
        <View key={routine.name} style={{ borderTopWidth: index ? StyleSheet.hairlineWidth : 0, borderColor: colors.border }}>
          <RoutineRow routine={routine} exercises={exercises} onStart={() => onStart(routine)}>
            <Pressable accessibilityRole="button" onPress={() => customize(copyTemplate(routine))}
              className="min-h-[44px] flex-row items-center justify-center gap-2">
              <Ionicons name="copy-outline" size={18} color={colors.accent} />
              <Text className="shrink font-bold" style={{ color: colors.accent }}>Customize a copy</Text>
            </Pressable>
          </RoutineRow>
        </View>
      ))}
      {copy && <RoutineEditor initial={copy} exercises={exercises} copying close={saved => {
        customize(undefined)
        if (saved) onSaved()
      }} />}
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
