import AsyncStorage from '@react-native-async-storage/async-storage'
import { cacheKey } from './outbox'
import { SyncRevision } from './localWorkouts'
import type { Activity } from './activities'
import { useNotifications } from '../lib/notifications'
import { useActiveWorkout } from './activeWorkout'
import { useGoals } from '../lib/goalState'
import { useFocusEffect } from 'expo-router'
import { useCallback, useContext, useState } from 'react'
import { useAuth } from './auth'
import type { Unit } from './weight'
import type { Exercise } from './workout'

type Recent = { activities: Activity[]; id: string; day_type: string; performed_on: string; sets: { exercise_id: string }[] }
export type HomeProfile = { display_name: string | null; rest_seconds: number; units: Unit; split_type: string | null }
type HomeData = HomeProfile & { exercises: Exercise[]; recent: Recent[] }

export function useWorkoutHome(userId: string) {
  const version = useContext(SyncRevision)
  const [cached, setCached] = useState(false)
  const notifications = useNotifications()
  const goals = useGoals()
  const { retryHistory } = useActiveWorkout()
  const { client } = useAuth()
  const [data, setData] = useState<HomeData>()
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useFocusEffect(useCallback(() => {
    const controller = new AbortController()
    const { signal } = controller
    let answered = false
    const key = cacheKey(userId)
    // A previously signed-in user can start while the network is unavailable.
    void AsyncStorage.getItem(key).then(raw=>{
      if (!raw || signal.aborted || answered) return
      const setup:HomeData = JSON.parse(raw)
      if (!Array.isArray(setup.exercises) || !setup.exercises.length || !['kg','lb'].includes(setup.units)
        || !Number.isInteger(setup.rest_seconds)) return
      setData(current=>current ?? {...setup,recent:[]})
    }).catch(()=>{})
    async function load() {
      setError('')
      try {
        const [profile, exercises, recent] = await Promise.all([
          client.from('profiles').select('display_name,units,split_type,rest_seconds').eq('id', userId)
            .abortSignal(signal).single<HomeProfile>(),
          client.from('exercises').select('id,name,primary_muscle,secondary_muscles,equipment,movement_type')
            .order('name').abortSignal(signal).returns<Exercise[]>(),
          client.from('workouts').select('id,day_type,performed_on,activities,sets(exercise_id)').eq('user_id', userId)
            .order('performed_on', { ascending: false }).limit(5).abortSignal(signal).returns<Recent[]>(),
        ])
        if (signal.aborted) return
        if (profile.error || exercises.error || recent.error) throw new Error()
        answered = true
        const setup = { ...profile.data, exercises: exercises.data }
        setData({ ...setup, recent: recent.data })
        setCached(false)
        void AsyncStorage.setItem(key,JSON.stringify(setup)).catch(()=>{})
      } catch {
        if (!signal.aborted) {
          setCached(true)
          setError('Could not refresh workouts. Check your connection and try again.')
        }
      }
    }
    void load()
    return () => controller.abort()
  }, [attempt, client, userId, version]))
  async function removeWorkout(id: string) {
    setDeleting(true)
    try {
      const { error } = await client.from('workouts').delete()
        .eq('user_id', userId).eq('id', id).select('id').single()
      if (error) throw error
      notifications.refresh()
      void goals.reload()
      retryHistory()
      setData(current => current && { ...current, recent: current.recent.filter(w => w.id !== id) })
      setAttempt(n => n + 1)
    } finally {
      setDeleting(false)
    }
  }

  return { data, error, cached, deleting, removeWorkout, reload: () => setAttempt(n => n + 1) }
}
