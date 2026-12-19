import { useRef, useState } from 'react'
import { Alert, Keyboard, Pressable, Text } from 'react-native'
import { useAuth } from '../lib/auth'
import { useActiveWorkout } from '../lib/activeWorkout'
import { useTheme } from '../lib/theme'
import { firstSet, workoutPayload, type Draft, type Exercise } from '../lib/workout'
import { Action } from './Action'
import { ExerciseBlock } from './ExerciseBlock'
import { ExercisePicker } from './ExercisePicker'

type Props = { draft: Draft & { exercises: Exercise[] } }

export function WorkoutEditor({ draft }: Props) {
  const { client } = useAuth()
  const { colors } = useTheme()
  const { update, exit: onExit } = useActiveWorkout()
  const { exercises } = draft
  const [picking, setPicking] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const inFlight = useRef(false)
  const count = draft.blocks.reduce((n, block) => n + block.sets.length, 0)

  function edit(change: Pick<Draft, 'blocks'>) {
    setError('')
    update(change.blocks)
  }

  async function finish() {
    Keyboard.dismiss()
    if (inFlight.current) return
    const result = workoutPayload(draft)
    if (!result.payload) {
      setError(result.error)
      return
    }
    inFlight.current = true
    setSaving(true)
    setError('')
    try {
      const { data, error } = await client.rpc('log_workout', result.payload)
      if (error?.code === 'PT409') {
        setError('This workout was already saved with different details. Your latest changes were not saved.')
        return
      }
      if (error?.code === 'PGRST202') {
        setError('Workout logging needs the 004_workout_logging.sql migration in Supabase.')
        return
      }
      if (error || data !== draft.id) throw new Error()
      onExit(draft.type + ' saved · ' + count + (count === 1 ? ' set' : ' sets'))
    } catch {
      setError('Could not confirm the save. Check your connection and tap Finish workout again.')
    } finally {
      inFlight.current = false
      setSaving(false)
    }
  }

  function discard() {
    if (!count) return onExit('')
    Alert.alert('Discard workout?', 'Your unsaved sets will be lost.', [
      { text: 'Keep logging', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => onExit('') },
    ])
  }

  return (
    <>
      <Text style={{ color: colors.muted }}>Use 0 {draft.unit} for exercises without added weight.</Text>
      {draft.blocks.map((block, index) => (
        <ExerciseBlock key={block.exercise.id} block={block} unit={draft.unit} date={draft.date} disabled={saving}
          onChange={next => edit({ blocks: next.sets.length
            ? draft.blocks.map((item, i) => i === index ? next : item)
            : draft.blocks.filter((_, i) => i !== index) })} />
      ))}
      <Pressable accessibilityRole="button" disabled={saving} onPress={() => setPicking(true)}
        className="items-center rounded-xl border p-4" style={{ borderColor: colors.accent }}>
        <Text className="text-base font-semibold" style={{ color: colors.accent }}>+ Add exercise</Text>
      </Pressable>
      {picking && <ExercisePicker exercises={exercises} selected={draft.blocks.map(b => b.exercise.id)}
        onClose={() => setPicking(false)} onPick={exercise => {
          edit({ blocks: [...draft.blocks, { exercise, sets: [firstSet(exercise)] }] })
          setPicking(false)
        }} />}
      {!!error && <Text accessibilityRole="alert" style={{ color: colors.error }}>{error}</Text>}
      <Action disabled={saving || !count} onPress={finish}
        label={saving ? 'Saving…' : 'Finish workout · ' + count + (count === 1 ? ' set' : ' sets')} />
      <Pressable accessibilityRole="button" disabled={saving} onPress={discard} className="items-center py-3">
        <Text style={{ color: colors.error }}>Discard workout</Text>
      </Pressable>
    </>
  )
}
