import { useRouter } from 'expo-router'
import { useRef, useState } from 'react'
import { Alert, Keyboard, Pressable, Text } from 'react-native'
import { useAuth } from '../lib/auth'
import { useActiveWorkout } from '../lib/activeWorkout'
import { useTheme } from '../lib/theme'
import { firstSet, workoutOptions, workoutPayload, type Draft, type Exercise } from '../lib/workout'
import { Action } from './Action'
import { Section } from './Section'
import { ExercisePicker } from './ExercisePicker'

type Props = { draft: Draft & { exercises: Exercise[] } }

export function WorkoutEditor({ draft }: Props) {
  const { client } = useAuth()
  const { colors } = useTheme()
  const { update, exit: onExit } = useActiveWorkout()
  const router = useRouter()
  const { active, remaining, canFinish } = workoutOptions(draft)
  const [picking, setPicking] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const inFlight = useRef(false)
  const count = draft.blocks.reduce((n, block) => n + block.sets.length, 0)

  function openExercise(exercise: Exercise) {
    setError('')
    setPicking(false)
    const existing = draft.blocks.find(block => block.exercise.id === exercise.id)
    update(existing
      ? draft.blocks.map(block => block === existing ? { ...block, finished: false } : block)
      : [...draft.blocks, { exercise, sets: [firstSet(exercise)] }])
    router.push('/exercise')
  }

  async function finish() {
    Keyboard.dismiss()
    if (!canFinish || inFlight.current) return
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
      {active ? (
        <Action label={'Resume ' + active.exercise.name} disabled={false} onPress={() => router.push('/exercise')} />
      ) : (
        <>
          {canFinish && (
            <Section title="Completed exercises">
              {draft.blocks.map(({ exercise, sets }) => (
                <Pressable key={exercise.id} accessibilityRole="button" disabled={saving}
                  accessibilityLabel={'Edit ' + exercise.name} onPress={() => openExercise(exercise)}
                  className="flex-row items-center gap-3 py-2">
                  <Text className="flex-1 font-semibold" style={{ color: colors.text }}>{exercise.name}</Text>
                  <Text style={{ color: colors.muted }}>{sets.length} {sets.length === 1 ? 'set' : 'sets'}</Text>
                  <Text style={{ color: colors.accent }}>Edit</Text>
                </Pressable>
              ))}
            </Section>
          )}
          {remaining.length ? (
            <Pressable accessibilityRole="button" disabled={saving} onPress={() => setPicking(true)}
              className="items-center rounded-xl border p-4" style={{ borderColor: colors.accent }}>
              <Text className="text-base font-semibold" style={{ color: colors.accent }}>+ Add exercise</Text>
            </Pressable>
          ) : (
            <Text style={{ color: colors.muted }}>No more exercises available for {draft.type}.</Text>
          )}
          {picking && <ExercisePicker exercises={remaining} onClose={() => setPicking(false)} onPick={openExercise} />}
          {!!error && <Text accessibilityRole="alert" style={{ color: colors.error }}>{error}</Text>}
          {canFinish && (
            <Action disabled={saving} onPress={finish}
              label={saving ? 'Saving…' : 'Finish workout · ' + count + (count === 1 ? ' set' : ' sets')} />
          )}
        </>
      )}
      <Pressable accessibilityRole="button" disabled={saving} onPress={discard} className="items-center py-3">
        <Text style={{ color: colors.error }}>Discard workout</Text>
      </Pressable>
    </>
  )
}
