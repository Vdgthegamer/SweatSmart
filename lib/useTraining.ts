import type { WorkoutRow } from './history'
import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { useAuth } from './auth'
import type { LoggedLift as Lift } from './progression'
import type { Unit } from './weight'

type Training = { workouts: WorkoutRow[]; goal: number | null; days: string[]; lifts: Lift[]; unit: Unit }

export async function pages<T>(fetchPage: (offset: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const rows: T[] = []
  while (true) {
    const { data, error } = await fetchPage(rows.length)
    if (error || !data) throw error
    rows.push(...data)
    if (data.length < 500) return rows
  }
}

export function useTraining(userId: string) {
  const { client } = useAuth()
  const [data, setData] = useState<Training>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useFocusEffect(useCallback(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function load() {
      setFailed(false)
      try {
        const [workouts, lifts, profile] = await Promise.all([
          pages<WorkoutRow>(offset => client.from('workouts').select('id,performed_on,day_type,duration_seconds')
            .eq('user_id', userId).order('id').range(offset, offset + 499).abortSignal(signal)),
          pages<Lift>(offset => client.from('sets')
            .select('exercise_id,workout_id,feel,created_at,weight_kg,reps,workouts!inner(performed_on),exercises!inner(name,primary_muscle,secondary_muscles)')
            .eq('workouts.user_id', userId).order('id').range(offset, offset + 499).abortSignal(signal).returns<Lift[]>()),
          client.from('profiles').select('units,weekly_goal').eq('id', userId).abortSignal(signal).single<{ units: Unit; weekly_goal: number | null }>(),
        ])
        if (profile.error) throw profile.error
        if (!signal.aborted) setData({ workouts, goal: profile.data.weekly_goal, days: workouts.map(w => w.performed_on), lifts, unit: profile.data.units })
      } catch {
        if (!signal.aborted) setFailed(true)
      }
    }
    void load()
    return () => controller.abort()
  }, [client, userId, attempt]))
  return { data, failed, retry: () => setAttempt(n => n + 1) }
}
