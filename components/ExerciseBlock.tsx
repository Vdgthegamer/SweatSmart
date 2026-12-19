import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, Text, TextInput, View } from 'react-native'
import { useTheme } from '../lib/theme'
import type { Block, DraftSet } from '../lib/workout'
import type { Unit } from '../lib/weight'
import { Section } from './Section'

type Props = {
  block: Block
  unit: Unit
  disabled: boolean
  onChange: (sets: DraftSet[]) => void
}

export function ExerciseBlock({ block, unit, disabled, onChange }: Props) {
  const { colors, dark } = useTheme()
  const { sets, exercise } = block
  function patch(index: number, change: Partial<DraftSet>) {
    onChange(sets.map((set, i) => i === index ? { ...set, ...change } : set))
  }
  return (
    <Section title={exercise.name}>
      {sets.map((set, index) => (
        <View key={index} className="gap-2 border-b pb-4" style={{ borderColor: colors.border }}>
          <View className="flex-row items-center justify-between">
            <Text className="font-semibold" style={{ color: colors.text }}>Set {index + 1}</Text>
            <Pressable disabled={disabled} accessibilityRole="button" hitSlop={8}
              onPress={() => onChange(sets.filter((_, i) => i !== index))}>
              <Text style={{ color: colors.error }}>{sets.length === 1 ? 'Remove exercise' : 'Remove set'}</Text>
            </Pressable>
          </View>
          <View className="flex-row gap-3">
            {(['weight', 'reps'] as const).map(field => {
              const label = field === 'weight' ? 'Weight (' + unit + ')' : 'Reps'
              return (
                <View key={field} className="flex-1 gap-1">
                  <Text style={{ color: colors.muted }}>{label}</Text>
                  <TextInput accessibilityLabel={exercise.name + ' set ' + (index + 1) + ' ' + label}
                    editable={!disabled} keyboardType={field === 'weight' ? 'decimal-pad' : 'number-pad'}
                    keyboardAppearance={dark ? 'dark' : 'light'} value={set[field]}
                    onChangeText={text => patch(index, { [field]: text })}
                    className="rounded-xl border px-3 py-3 text-lg"
                    style={{ color: colors.text, backgroundColor: colors.background, borderColor: colors.border }} />
                </View>
              )
            })}
          </View>
          <Text style={{ color: colors.muted }}>Effort · 1 easy to 5 maximum</Text>
          <View className="flex-row gap-2">
            {[1, 2, 3, 4, 5].map(feel => (
              <Pressable key={feel} disabled={disabled} accessibilityRole="radio"
                accessibilityLabel={'Effort ' + feel} accessibilityState={{ checked: set.feel === feel }}
                onPress={() => patch(index, { feel })} className="flex-1 items-center rounded-xl py-3"
                style={{ backgroundColor: set.feel === feel ? colors.accent : colors.background }}>
                <Text className="font-semibold" style={{ color: set.feel === feel ? colors.onAccent : colors.text }}>{feel}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
      <Pressable disabled={disabled} accessibilityRole="button" className="flex-row items-center justify-center gap-2 py-2"
        onPress={() => onChange([...sets, { ...sets[sets.length - 1] }])}>
        <Ionicons name="add" size={20} color={colors.accent} />
        <Text className="font-semibold" style={{ color: colors.accent }}>Add set</Text>
      </Pressable>
    </Section>
  )
}
