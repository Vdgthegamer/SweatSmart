import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './auth'
import type { History } from './highlights'
import { pages } from './useTraining'

// One snapshot for the full session. Exclude its stable ID even after a save retry.
export function useWorkoutHistory(id?: string) {
  const { client, session } = useAuth()
  const userId = session?.user.id
  const [snapshot, setSnapshot] = useState<{ id: string; history: History | null }>()
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!id || !userId) return
    const controller = new AbortController()
    const { signal } = controller
    type Row = History['lifts'][number]
    Promise.all([
      pages<{ performed_on: string }>(offset => client.from('workouts').select('performed_on')
        .eq('user_id', userId).neq('id', id).order('id').range(offset, offset + 499).abortSignal(signal)),
      pages<Row>(offset => client.from('sets').select('exercise_id,weight_kg,reps,workouts!inner(performed_on)')
        .eq('workouts.user_id', userId).neq('workout_id', id).order('id')
        .range(offset, offset + 499).abortSignal(signal).returns<Row[]>()),
      pages<{ completed_at: string }>(offset => client.from('goals').select('completed_at')
        .eq('user_id', userId).not('completed_at','is',null).order('id').range(offset, offset+499).abortSignal(signal)),
    ]).then(([workouts, lifts, goals]) => {
      if (!signal.aborted) setSnapshot({ id, history: { completed: goals.map(g => g.completed_at), days: workouts.map(w => w.performed_on), lifts } })
    }).catch(() => {
      if (!signal.aborted) setSnapshot({ id, history: null })
    })
    return () => controller.abort()
  }, [client, userId, id, attempt])
  const retryHistory = useCallback(() => {
    setSnapshot(undefined)
    setAttempt(n=>n+1)
  },[])
  return {
    history: snapshot?.id === id ? snapshot?.history ?? null : null,
    historyFailed: !!snapshot && snapshot.id === id && !snapshot.history,
    retryHistory,
  }
}
