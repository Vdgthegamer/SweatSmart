import { useEffect, useState } from 'react'
import { useAuth } from './auth'
import type { PreviousSet } from './workout'

export function usePreviousSets(exerciseId: string, date: string) {
  const { session, client } = useAuth()
  const userId = session?.user.id
  const [rows, setRows] = useState<(PreviousSet & { feel: number })[] | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!userId) return
    const controller = new AbortController()
    const { signal } = controller
    async function load() {
      try {
        const { data, error } = await client.from('sets')
          .select('weight_kg,reps,feel,workouts!inner(performed_on)')
          .eq('exercise_id', exerciseId).eq('workouts.user_id', userId)
          .lte('workouts.performed_on', date)
          .order('workouts(performed_on)', { ascending: false })
          .order('created_at', { ascending: false }).order('id')
          .limit(100).abortSignal(signal).returns<(PreviousSet & { feel: number })[]>()
        if (error) throw error
        if (!signal.aborted) setRows(data)
      } catch {
        if (!signal.aborted) setFailed(true)
      }
    }
    void load()
    return () => controller.abort()
  }, [client, userId, exerciseId, date])
  return { rows, failed }
}
