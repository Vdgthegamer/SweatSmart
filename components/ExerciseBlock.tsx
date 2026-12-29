import { equipmentKind, loadStep } from '../lib/loadSteps'
import { WorkoutNote } from './WorkoutNote'
import { suggestionNotice } from '../lib/legal'
import { ProgressLink } from './ProgressLink'
import { targetText } from '../lib/routines'
import { suggest } from '../lib/suggestions'
import { displayWeight } from '../lib/weight'
import Ionicons from '@expo/vector-icons/Ionicons'
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated'
import { useActiveWorkout } from '../lib/activeWorkout'
import { setRecords } from '../lib/highlights'
import { useState } from 'react'
import { Keyboard, Platform, Pressable, Text, View } from 'react-native'
import { badgeColors, useTheme } from '../lib/theme'
import { changeSet, removeSet, firstSet, validateSet, type Block, type DraftSet } from '../lib/workout'
import type { Unit } from '../lib/weight'
import { usePreviousSets } from '../lib/usePreviousSets'
import { Section } from './Section'
import { SetFields } from './SetFields'
import { Action } from './Action'

type Props = {
  block: Block
  unit: Unit
  date: string
  onFinish: () => void
  onChange: (block: Block, completed?: boolean) => void
}

export function ExerciseBlock({ block, unit, date, onFinish, onChange }: Props) {
  const { colors } = useTheme()
  const { sets, exercise, closed } = block
  const { draft, history, historyFailed, retryHistory, logging } = useActiveWorkout()
  const target = draft?.plan?.find(t => t.exercise_id === exercise.id)
  const wins = setRecords(block, { unit, date }, history)
  const { rows, failed } = usePreviousSets(exercise.id, date)
  const editing = block.editing ?? null
  function setEditing(value: Block['editing']) {
    onChange({ ...block, editing: value })
  }
  const [error, setError] = useState('')
  const completed = closed ? sets.length : sets.length - 1
  const index = editing?.index ?? completed
  const entry = editing?.value ?? sets[index]

  const kind = equipmentKind(exercise)
  const override = logging.steps[`${kind}.${unit}`]
  const step = loadStep(exercise, unit, rows ?? [], override)
  const suggestion = logging.suggestions && !editing && entry && suggest(exercise, unit,
    sets.slice(0, completed).flatMap(set => {
      const values = validateSet(set, unit).values
      return values ? [{ ...values, feel: set.feel }] : []
    }), rows ?? [], target, step)

  const suggestedWeight = suggestion ? displayWeight(suggestion.weightKg, unit) : ''
  const canFill = suggestion && (!entry.reps || !entry.weight) &&
    (!entry.reps || Number(entry.reps) === suggestion.reps) &&
    (!entry.weight || Number(entry.weight.replace(',', '.')) === Number(suggestedWeight))

  function update(value: DraftSet) {
    setError('')
    if (editing) setEditing({ index, value })
    else onChange(changeSet(block, index, value))
  }

  function complete() {
    Keyboard.dismiss()
    const result = validateSet(entry, unit)
    if (result.error) {
      setError('Set ' + (index + 1) + ' ' + result.error)
      return
    }
    if (editing) onChange({ ...changeSet(block, index, entry), editing: undefined })
    else onChange({ ...block, closed: true }, true)
    setError('')
  }

  function remove() {
    setError('')
    onChange({ ...removeSet(block, index), editing: undefined })
  }

  return (
    <Section title={exercise.name} heading>
      <ProgressLink id={exercise.id} name={exercise.name} />
      <WorkoutNote label="exercise note" value={block.note} change={note=>onChange({...block,note})} />
      {target && <Text style={{ color: colors.accent }}>Target · {targetText(target)}</Text>}
      {historyFailed && <Text accessibilityRole="button" onPress={retryHistory} className="min-h-[44px] py-3" style={{ color: colors.error }}>
        Records unavailable. Tap to retry.
      </Text>}
      {completed > 0 && (
        <View>
          <View className="flex-row pb-1">
            {['Set', 'Weight (' + unit + ')', 'Reps'].map(label => (
              <Text key={label} className="flex-1 text-xs font-semibold" style={{ color: colors.muted }}>{label}</Text>
            ))}
            <View className="w-[50px]" />
          </View>
          {sets.slice(0, completed).map((set, i) => (
            <View key={i} className="flex-row items-center border-b" style={{ borderColor: colors.border }}>
              <View className="flex-1 flex-row items-center gap-2">
                <Text className="font-semibold" style={{ color: colors.text }}>{i + 1}</Text>
                {wins.some(record => record.index === i) && (
                  <Animated.View entering={ZoomIn.springify().damping(9)}>
                    <Ionicons name="trophy" accessibilityLabel="Personal record" size={18} color={badgeColors.metals.Gold[1]} />
                  </Animated.View>
                )}
              </View>
              {[set.weight, set.reps].map((value, column) => (
                <Text key={column} className="flex-1 font-semibold" style={{ color: colors.text, fontVariant: ['tabular-nums'] }}>{value}</Text>
              ))}
              <Pressable accessibilityRole="button" accessibilityLabel={'Edit set ' + (i + 1)}
                disabled={editing !== null} className="min-h-[44px] w-[50px] items-end justify-center py-3 disabled:opacity-40"
                onPress={() => { setError(''); setEditing({ index: i, value: set }) }}>
                <Text className="text-sm font-semibold" style={{ color: colors.accent }}>Edit</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
      {entry ? (
        <>
          <View className="flex-row flex-wrap items-center justify-between gap-2">
            <Text className="font-semibold" style={{ color: colors.text }}>
              {editing === null ? 'Set ' : 'Editing set '}{index + 1}
            </Text>
            <Pressable accessibilityRole="button" className="min-h-[44px] justify-center" onPress={remove}>
              <Text style={{ color: colors.error }}>{sets.length === 1 ? 'Remove exercise' : 'Remove set'}</Text>
            </Pressable>
          </View>
          {suggestion && (
            <Pressable accessibilityRole="button" disabled={!canFill} className="rounded-xl p-3 active:opacity-70"
              style={{ backgroundColor: colors.accent + '18' }}
              onPress={() => update({ ...entry, reps: entry.reps || String(suggestion.reps),
                weight: entry.weight || suggestedWeight || '0' })}>
              <Text className="font-bold" style={{ color: colors.accent }}>
                {completed ? 'Next set' : 'Suggested start'} · {suggestedWeight && suggestedWeight + ' ' + unit + (kind === 'dumbbell' ? ' each' : '') + ' × '}{suggestion.reps} reps
              </Text>
              <Text style={{ color: colors.muted }}>{suggestion.reason}{canFill ? ' Tap to fill blanks.' : ''}</Text>
            </Pressable>
          )}
          {suggestion && <Text className="text-sm" style={{ color:colors.muted }}>{suggestionNotice}</Text>}
          <Animated.View key={index} entering={Platform.OS === 'web' ? undefined : FadeInDown.duration(180).withInitialValues({ transform: [{ translateY: 10 }] })}>
            <SetFields kind={kind} step={step} override={override}
              changeStep={value => logging.setStep(kind, unit, value)} entry={entry} unit={unit} previous={rows} failed={failed} disabled={false} onChange={update} />
          </Animated.View>
          {!!error && <Text accessibilityRole="alert" style={{ color: colors.error }}>{error}</Text>}
          {editing && (
            <Pressable accessibilityRole="button" className="min-h-[44px] items-center justify-center py-2"
              onPress={() => { setError(''); setEditing(undefined) }}>
              <Text style={{ color: colors.muted }}>Cancel edit</Text>
            </Pressable>
          )}
          <Action label={editing === null ? 'Complete set' : 'Done editing'} disabled={false} onPress={complete} />
        </>
      ) : (
        <>
          <Pressable accessibilityRole="button" className="min-h-[44px] items-center justify-center py-2"
            onPress={() => onChange({ ...block, closed: false, sets: [...sets, firstSet(exercise)] })}>
            <Text className="font-semibold" style={{ color: colors.accent }}>+ Add next set</Text>
          </Pressable>
          <Action label="Finish exercise" disabled={false} onPress={onFinish} />
        </>
      )}
    </Section>
  )
}
