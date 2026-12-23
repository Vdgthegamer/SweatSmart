import type { SupabaseClient } from '@supabase/supabase-js'
import type { WorkoutRow } from './history'
import { useFocusEffect } from 'expo-router'
import { SyncRevision } from './localWorkouts'
import { useCallback, useContext, useState } from 'react'
import { useAuth } from './auth'
import type { LoggedLift as Lift } from './progression'
import type { Unit } from './weight'

type Details = { birthday: string | null; featured_badges: string[] }
export type Training = Partial<Details> & { workouts: WorkoutRow[]; goal: number | null; days: string[]; lifts: Lift[]; unit: Unit }

export async function pages<T>(fetchPage: (offset: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const rows: T[] = []
  while (true) {
    const { data, error } = await fetchPage(rows.length)
    if (error || !data) throw error
    rows.push(...data)
    if (data.length < 500) return rows
  }
}

function loadLifts(client:SupabaseClient, userId:string, signal:AbortSignal) {
  return pages<Lift>(offset => client.from('sets')
      .select('exercise_id,workout_id,feel,created_at,weight_kg,reps,workouts!inner(performed_on),exercises!inner(name,movement_type,primary_muscle,secondary_muscles)')
      .eq('workouts.user_id', userId).order('id').range(offset, offset + 499).abortSignal(signal).returns<Lift[]>())
}

// The Home recovery preview only needs lifts. Keep the complete set history for personal bests.
export function useLiftHistory(userId:string) {
  const { client } = useAuth()
  const version = useContext(SyncRevision)
  const [lifts, setLifts] = useState<Lift[]>()
  const [failed, fail] = useState(false)
  useFocusEffect(useCallback(()=>{
    const controller = new AbortController()
    const { signal } = controller
    void loadLifts(client,userId,signal).then(rows=>{
      if (!signal.aborted) { setLifts(rows); fail(false) }
    }).catch(()=>{ if (!signal.aborted) fail(true) })
    return ()=>controller.abort()
  },[client,userId,version]))
  return { lifts,failed }
}

export async function loadTraining(client: SupabaseClient, userId: string, signal: AbortSignal, badges = false, notes = false): Promise<Training> {
  const fields = 'id,performed_on,day_type,activities,duration_seconds'
    + (badges ? ',finish_minute,scheduled_days' : '') + (notes ? ',session_note,exercise_notes' : '')
  const [workouts, lifts, profile] = await Promise.all([
    pages<WorkoutRow>(offset => client.from('workouts').select(fields)
      .eq('user_id', userId).order('id').range(offset, offset + 499).abortSignal(signal).returns<WorkoutRow[]>()),
    loadLifts(client,userId,signal),
    client.from('profiles').select(badges ? 'units,weekly_goal,birthday,featured_badges' : 'units,weekly_goal').eq('id', userId).abortSignal(signal).single<Partial<Details> & { units: Unit; weekly_goal: number | null }>(),
  ])
  if (profile.error) throw profile.error
  return { birthday:profile.data.birthday, featured_badges:profile.data.featured_badges, workouts, goal: profile.data.weekly_goal, days: workouts.map(w => w.performed_on), lifts, unit: profile.data.units }
}

export function useTraining(userId: string, badges = false, notes = false) {
  const version = useContext(SyncRevision)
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
        const next = await loadTraining(client,userId,signal,badges,notes)
        if (!signal.aborted) setData(next)
      } catch {
        if (!signal.aborted) setFailed(true)
      }
    }
    void load()
    return () => controller.abort()
  }, [client, userId, attempt, badges, notes, version]))
  return { data, failed, retry: () => setAttempt(n => n + 1) }
}
