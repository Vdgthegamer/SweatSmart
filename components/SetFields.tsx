import { PlateCalculator } from './PlateCalculator'
import { MotionButton } from './Motion'
import { useState } from 'react'
import { increments, moveLoad, type Kind } from '../lib/loadSteps'
import { WeightRuler } from './WeightRuler'
import { Pressable, Text, TextInput, View } from 'react-native'
import { useTheme } from '../lib/theme'
import { quickPicks, type DraftSet, type PreviousSet } from '../lib/workout'
import type { Unit } from '../lib/weight'

type Props = {
  kind: Kind
  step: number
  override?: number
  changeStep: (value?: number) => void
  entry: DraftSet
  unit: Unit
  previous: PreviousSet[] | null
  failed: boolean
  disabled: boolean
  onChange: (set: DraftSet) => void
}

export function SetFields({ kind, step, override, changeStep, entry, unit, previous, failed, disabled, onChange }: Props) {
  const { colors } = useTheme()
  const [choosing, setChoosing] = useState(false)
  const loaded = kind !== 'unloaded'
  const picks = quickPicks(previous ?? [], unit, loaded ? step : undefined)
  const load = Number(entry.weight.replace(',', '.'))
  const weight = Number.isFinite(load) && load >= 0 ? load : 0
  const label = kind === 'dumbbell' ? 'Per dumbbell' : loaded ? 'Weight' : 'Added weight'
  const setWeight = (value: number) => onChange({ ...entry, weight: String(value) })
  return (
    <View className="gap-3">
      <Text className="text-xs" style={{ color: colors.muted }}>
        {failed ? 'History unavailable · Starter values' : !previous ? 'Loading previous sets…'
          : previous.length ? 'From previous workouts' : 'Starter values'}
      </Text>
      <View className="gap-2">
        <View className="flex-row flex-wrap items-center justify-between gap-x-2">
          <Text className="font-semibold" style={{ color: colors.text }}>{label} ({unit})</Text>
          {loaded && <Pressable accessibilityRole="button" accessibilityState={{ expanded: choosing }} disabled={disabled}
            className="min-h-[44px] justify-center" onPress={() => setChoosing(!choosing)}>
            <Text className="font-bold" style={{ color: colors.accent }}>Step · {step} {unit} {choosing ? '⌃' : '⌄'}</Text>
          </Pressable>}
        </View>
        {loaded && choosing && (
          <View className="flex-row flex-wrap gap-1">
            {[undefined, ...increments[unit]].map(value => (
              <Chip key={value ?? 'default'} text={value ? value + ' ' + unit : 'Auto'} selected={value === override}
                disabled={disabled} onPress={() => { changeStep(value); setChoosing(false) }} />
            ))}
          </View>
        )}
        <NumberField label={label + ' (' + unit + ')'} value={entry.weight} decimal disabled={disabled}
          picks={previous || failed ? picks.weight : []}
          change={text => onChange({ ...entry, weight: text })}
          adjust={direction => setWeight(moveLoad(weight, direction, step))} />
        {loaded && <WeightRuler value={weight} step={step} unit={unit} disabled={disabled} onChange={setWeight} />}
      </View>
      {kind === 'bar' && <PlateCalculator unit={unit} weight={entry.weight} disabled={disabled}
        apply={value => onChange({ ...entry, weight: value })} />}
      <View className="gap-2">
        <Text className="font-semibold" style={{ color: colors.text }}>Reps</Text>
        <NumberField label="Reps" value={entry.reps} disabled={disabled} picks={previous || failed ? picks.reps : []}
          change={text => onChange({ ...entry, reps: text })}
          adjust={direction => onChange({ ...entry,
            reps: String(Math.max(1, Math.min(2147483647, (Number.parseInt(entry.reps, 10) || 0) + direction))) })} />
      </View>
      <Text style={{ color: colors.muted }}>Comfort · 1 very hard to 5 easy</Text>
      <View className="flex-row flex-wrap gap-1">
        {[1, 2, 3, 4, 5].map(comfort => {
          // Keep the stored effort scale consistent with existing workouts.
          const feel = 6 - comfort
          const selected = entry.feel === feel
          return (
            <MotionButton compact grow key={feel} disabled={disabled} accessibilityRole="radio"
              accessibilityLabel={'Comfort ' + comfort} accessibilityState={{ checked: selected }}
              onPress={() => onChange({ ...entry, feel })} className="min-h-[44px] min-w-[44px] items-center justify-center rounded-xl py-2"
              style={{ backgroundColor: selected ? colors.accent : colors.background }}>
              <Text className="font-semibold" style={{ color: selected ? colors.onAccent : colors.text }}>{comfort}</Text>
            </MotionButton>
          )
        })}
      </View>
    </View>
  )
}

function Chip({ text, label, selected, disabled, onPress }: {
  text: string; label?: string; selected?: boolean; disabled: boolean; onPress: () => void
}) {
  const { colors } = useTheme()
  return (
    <MotionButton compact accessibilityRole="button" accessibilityLabel={label ?? text}
      accessibilityState={{ selected }} disabled={disabled} onPress={onPress}
      className="min-h-[44px] min-w-[44px] items-center justify-center rounded-xl px-3"
      style={{ backgroundColor: selected ? colors.accent : colors.accent + '18' }}>
      <Text className="font-bold" style={{ color: selected ? colors.onAccent : colors.accent }}>{text}</Text>
    </MotionButton>
  )
}

function NumberField({ label, value, decimal, disabled, picks, change, adjust }: {
  label: string; value: string; decimal?: boolean; disabled: boolean; picks: string[]
  change: (text: string) => void; adjust: (direction: -1 | 1) => void
}) {
  const { colors, dark } = useTheme()
  return (
    <>
      <View className="flex-row items-center gap-2">
        <Chip label={'Decrease ' + label} text="−" disabled={disabled} onPress={() => adjust(-1)} />
        <TextInput accessibilityLabel={label} editable={!disabled} selectTextOnFocus
          keyboardType={decimal ? 'decimal-pad' : 'number-pad'} keyboardAppearance={dark ? 'dark' : 'light'}
          value={value} onChangeText={change} placeholder="—" placeholderTextColor={colors.muted}
          className="min-h-12 min-w-0 flex-1 rounded-xl border px-2 py-2 text-center text-xl font-bold"
          style={{ color: colors.text, backgroundColor: colors.background, borderColor: colors.border }} />
        <Chip label={'Increase ' + label} text="+" disabled={disabled} onPress={() => adjust(1)} />
      </View>
      {!!picks.length && <View className="flex-row flex-wrap justify-center gap-2">
        {picks.map(pick => <Chip key={pick} label={label + ' ' + pick} text={pick} disabled={disabled}
          onPress={() => change(pick)} />)}
      </View>}
    </>
  )
}
