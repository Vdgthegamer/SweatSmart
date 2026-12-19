import { Pressable, Text, TextInput, View } from 'react-native'
import { useTheme } from '../lib/theme'
import { quickPicks, type DraftSet, type PreviousSet } from '../lib/workout'
import type { Unit } from '../lib/weight'

type Props = {
  entry: DraftSet
  unit: Unit
  previous: PreviousSet[] | null
  failed: boolean
  disabled: boolean
  onChange: (set: DraftSet) => void
}

export function SetFields({ entry, unit, previous, failed, disabled, onChange }: Props) {
  const { colors, dark } = useTheme()
  const picks = quickPicks(previous ?? [], unit)
  return (
    <View className="gap-3">
      <Text className="text-xs" style={{ color: colors.muted }}>
        {failed ? 'History unavailable · Starter values' : !previous ? 'Loading previous sets…'
          : previous.length ? 'From previous workouts' : 'Starter values'}
      </Text>
      <View className="flex-row gap-3">
        {(['weight', 'reps'] as const).map(field => {
          const label = field === 'weight' ? 'Weight (' + unit + ')' : 'Reps'
          const change = (text: string) => onChange({ ...entry, [field]: text })
          return (
            <View key={field} className="flex-1 gap-2">
              <Text style={{ color: colors.muted }}>{label}</Text>
              <TextInput accessibilityLabel={label} editable={!disabled} selectTextOnFocus
                keyboardType={field === 'weight' ? 'decimal-pad' : 'number-pad'}
                keyboardAppearance={dark ? 'dark' : 'light'} value={entry[field]} onChangeText={change}
                className="rounded-xl border px-3 py-3 text-lg"
                style={{ color: colors.text, backgroundColor: colors.background, borderColor: colors.border }} />
              <View className="flex-row flex-wrap gap-1">
                {(previous || failed) && picks[field].map(value => (
                  <Pressable key={value} accessibilityRole="button" accessibilityLabel={label + ' ' + value}
                    disabled={disabled} onPress={() => change(value)}
                    className="min-h-10 min-w-10 items-center justify-center rounded-lg px-2"
                    style={{ backgroundColor: colors.accent + '18' }}>
                    <Text className="font-semibold" style={{ color: colors.accent }}>{value}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )
        })}
      </View>
      <Text style={{ color: colors.muted }}>Comfort · 1 very hard to 5 easy</Text>
      <View className="flex-row gap-2">
        {[1, 2, 3, 4, 5].map(comfort => {
          // Keep the stored effort scale consistent with existing workouts.
          const feel = 6 - comfort
          const selected = entry.feel === feel
          return (
            <Pressable key={feel} disabled={disabled} accessibilityRole="radio"
              accessibilityLabel={'Comfort ' + comfort} accessibilityState={{ checked: selected }}
              onPress={() => onChange({ ...entry, feel })} className="flex-1 items-center rounded-xl py-3"
              style={{ backgroundColor: selected ? colors.accent : colors.background }}>
              <Text className="font-semibold" style={{ color: selected ? colors.onAccent : colors.text }}>{comfort}</Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
