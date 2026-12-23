import { WorkoutNote } from './WorkoutNote'
import { ActivityEditor } from './ActivityEditor'
import { activityText, workoutText } from '../lib/activities'
import type { WorkoutSession } from '../lib/workoutSession'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useNotifications } from '../lib/notifications'
import { duration } from '../lib/history'
import { useGoals } from '../lib/goalState'
import { targetText } from '../lib/routines'
import { useRouter } from 'expo-router'
import { useRef, useState } from 'react'
import { Alert, Keyboard, Pressable, Text, View } from 'react-native'
import { useAuth } from '../lib/auth'
import { useActiveWorkout } from '../lib/activeWorkout'
import { useTheme } from '../lib/theme'
import { firstSet, privateNotes, workoutOptions, workoutPayload, type Exercise } from '../lib/workout'
import { Action } from './Action'
import { Section } from './Section'
import { ExercisePicker } from './ExercisePicker'

type Props = { draft: WorkoutSession }

export function WorkoutEditor({ draft }: Props) {
  const notifications = useNotifications()
  const goals = useGoals()
  const { client, session } = useAuth()
  const { colors } = useTheme()
  const { setNote, addExercise, skip, setActivities, update, finish: onExit, discard, saving, setSaving } = useActiveWorkout()
  const router = useRouter()
  const { active, remaining, available, canFinish } = workoutOptions(draft)
  const [picking, setPicking] = useState<'day' | 'extend' | null>(null)
  const [error, setError] = useState('')
  const inFlight = useRef(false)
  const count = draft.blocks.reduce((n, block) => n + block.sets.length, 0)

  const activities = draft.activities ?? []
  const [editing, edit] = useState<number | null>(null)
  const summary = workoutText(count, activities)
  function openExercise(exercise: Exercise) {
    setError('')
    setPicking(null)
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
      const now = new Date()
      const { data, error } = await client.rpc('log_session_notes', {
        p_owner:session!.user.id, ...privateNotes(draft),
        p_activities: activities,
        ...result.payload, seconds: duration(draft.beganAt, now.getTime()),
        local_minute: now.getHours() * 60 + now.getMinutes(),
        source_id: draft.routineId ?? null, source_template: draft.template ?? null,
      })
      if (error?.code === 'PT409') {
        setError('This workout was already saved with different details. Your latest changes were not saved.')
        return
      }
      if (error?.code === 'PGRST202') {
        setError('Workout logging needs the 022_workout_notes.sql migration in Supabase.')
        return
      }
      if (error || data !== draft.id) throw new Error()
      notifications.refresh()
      await goals.reload(true)
      onExit(draft.type + ' saved · ' + summary)
    } catch {
      setError('Could not confirm the save. Check your connection and tap Finish workout again.')
    } finally {
      inFlight.current = false
      setSaving(false)
    }
  }

  return (
    <>
      {active ? (
        <Action label={'Resume ' + active.exercise.name} disabled={false} onPress={() => router.push('/exercise')} />
      ) : (
        <>
          {!canFinish && !draft.plan?.length && remaining.length > 0 && (
            <Text style={{ color:colors.muted }}>Add an exercise or log a timed activity.</Text>
          )}
          {!!draft.blocks.length && (
            <Section title="Completed exercises">
              {draft.blocks.map(({ exercise, sets }) => (
                <Pressable key={exercise.id} accessibilityRole="button" disabled={saving}
                  accessibilityLabel={'Edit ' + exercise.name} onPress={() => openExercise(exercise)}
                  className="min-h-[44px] flex-row items-center gap-3 py-2">
                  <View className="flex-1 gap-1">
                    <Text className="font-semibold" style={{ color: colors.text }}>{exercise.name}</Text>
                    <Text style={{ color: colors.muted }}>{sets.length} {sets.length === 1 ? 'set' : 'sets'}</Text>
                  </View>
                  <Text style={{ color: colors.accent }}>Edit</Text>
                </Pressable>
              ))}
            </Section>
          )}
          {activities.length > 0 && (
            <Section title="Activities">
              {activities.map((a,i) => (
                <Pressable key={i} accessibilityRole="button" disabled={saving} onPress={() => edit(i)}
                  className="min-h-[48px] flex-row items-center gap-2">
                  <Text className="flex-1" style={{ color:colors.text }}>{activityText(a)}</Text>
                  <Text style={{ color:colors.accent }}>Edit</Text>
                </Pressable>
              ))}
            </Section>
          )}
          {draft.plan?.map(t => {
            const exercise = remaining.find(e => e.id === t.exercise_id)
            return exercise && (
              <View key={exercise.id} className="flex-row items-center gap-2">
                <Pressable accessibilityRole="button" disabled={saving} onPress={() => openExercise(exercise)}
                  className="min-h-[44px] flex-1 flex-row items-center gap-2 py-2">
                  <Ionicons name="play" size={16} color={colors.accent} />
                  <View className="flex-1 gap-1">
                    <Text className="font-bold" style={{ color: colors.accent }}>{exercise.name}</Text>
                    <Text style={{ color: colors.muted }}>{targetText(t)}</Text>
                  </View>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={'Skip ' + exercise.name}
                  disabled={saving} className="min-h-[44px] justify-center p-3" onPress={() => skip(exercise.id)}>
                  <Text style={{ color: colors.muted }}>Skip</Text>
                </Pressable>
              </View>
            )
          })}
          {remaining.length ? (
            <Pressable accessibilityRole="button" disabled={saving} onPress={() => setPicking('day')}
              className="items-center rounded-xl border p-4" style={{ borderColor: colors.accent }}>
              <Text className="text-base font-semibold" style={{ color: colors.accent }}>+ Add exercise</Text>
            </Pressable>
          ) : (
            <Text style={{ color: colors.muted }}>No more exercises available for {draft.type}.</Text>
          )}
          {draft.type !== 'Other' && (
            <Action label="Extend workout" disabled={saving} onPress={() => setPicking('extend')} />
          )}
          {(draft.type === 'Other' || canFinish) && (
            <Action label="+ Cardio or other activity" disabled={saving} onPress={() => edit(activities.length)} />
          )}
          {editing !== null && <ActivityEditor initial={activities[editing]} close={() => edit(null)}
            save={value => {
              const next = [...activities]
              if (value) next[editing] = value
              else next.splice(editing,1)
              setActivities(next)
              edit(null)
            }} />}
          {picking && <ExercisePicker onCreate={exercise=>{
            addExercise(exercise)
            if (picking==='extend' || workoutOptions({...draft,exercises:[exercise]}).remaining.length) openExercise(exercise)
            else Alert.alert('Exercise saved', 'This movement belongs to a different day. Use Extend workout to include it.')
          }} onActivity={() => { setPicking(null); edit(activities.length) }} extended={picking === 'extend'} exercises={picking === 'extend' ? available : remaining} onClose={() => setPicking(null)} onPick={openExercise} />}
          <WorkoutNote label="workout note" value={draft.note} disabled={saving} change={setNote} />
          {!!error && <Text accessibilityRole="alert" style={{ color: colors.error }}>{error}</Text>}
          {canFinish && (
            <Action disabled={saving} onPress={finish}
              label={saving ? 'Saving…' : 'Finish workout · ' + summary} />
          )}
        </>
      )}
      <Pressable accessibilityRole="button" disabled={saving} onPress={discard} className="min-h-[44px] items-center justify-center py-3">
        <Text style={{ color: colors.error }}>Discard workout</Text>
      </Pressable>
    </>
  )
}
