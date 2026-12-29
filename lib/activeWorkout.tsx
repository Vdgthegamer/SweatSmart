import { useLoggingPreferences } from './useLoggingPreferences'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Alert, AppState } from 'react-native'
import { randomUUID } from 'expo-crypto'
import * as Haptics from 'expo-haptics'
import { outbox } from './localWorkouts'
import { useWorkoutHistory } from './useWorkoutHistory'
import { useAuth } from './auth'
import { adjustRest, begin, restore, updateBlocks, workoutStorage, type Setup, type WorkoutSession } from './workoutSession'

const storage = workoutStorage(AsyncStorage)
export const clearWorkout = (id: string) => storage.write(id, null)

function useSessionState() {
  const userId = useAuth().session?.user.id
  const logging = useLoggingPreferences(userId)
  // Undefined means the device read is pending. Never overwrite a draft during startup.
  const [draft, setDraft] = useState<WorkoutSession | null>()
  const [saved, setSaved] = useState<WorkoutSession | null>(null)
  const [newSet, setNewSet] = useState(false)
  const history = useWorkoutHistory(draft?.id ?? saved?.id)
  const [intro, setIntro] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [storageError, setStorageError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const persisted = useRef<WorkoutSession | null | undefined>(undefined)

  useEffect(() => {
    if (!userId || (draft !== undefined && draft === persisted.current)) return
    let current = true
    if (draft === undefined) {
      storage.load(userId).then(async raw => {
        if (!current) return
        const session = restore(raw, Date.now())
        // A crash can interrupt removal of the draft just after the queue write.
        if (session && (await outbox.list(userId)).some(row=>row.p_id===session.id)) {
          await storage.write(userId,null)
          if (current) { persisted.current=null;setDraft(null) }
          return
        }
        if (!current) return
        persisted.current = session
        setDraft(session)
        if (raw && !session) setMessage('The local workout was damaged and could not be restored.')
      }).catch(() => {
        if (current) setStorageError('Could not read your unfinished workout.')
      })
    } else {
      persisted.current = undefined
      storage.write(userId, draft).then(() => {
        if (!current) return
        persisted.current = draft
        setStorageError('')
      }).catch(() => {
        if (current) setStorageError(draft ? 'Changes may be lost if you close the app.' : 'Could not clear the local workout.')
      })
    }
    return () => { current = false }
  }, [userId, draft, attempt])

  const deadline = draft?.restUntil
  useEffect(() => {
    if (deadline == null) return
    let timer: ReturnType<typeof setTimeout>
    let finished = false
    function check() {
      clearTimeout(timer)
      if (finished || deadline == null || AppState.currentState === 'background') return
      const delay = deadline - Date.now()
      if (delay > 0) {
        timer = setTimeout(check, delay)
        return
      }
      finished = true
      setDraft(current => current?.restUntil === deadline ? { ...current, restUntil: null } : current)
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})
    }
    const subscription = AppState.addEventListener('change', check)
    check()
    return () => {
      clearTimeout(timer)
      subscription.remove()
    }
  }, [deadline])

  function exit(result: string) {
    setMessage(result)
    setDraft(null)
  }

  return {
    draft, saved, intro, newSet, logging, ...history, message, setMessage,
    finish(result: string) {
      setSaved(draft ?? null)
      exit(result)
    },
    done() { setSaved(null) }, saving, setSaving, storageError,
    retryStorage() {
      setStorageError('')
      setAttempt(n => n + 1)
    },
    start(setup: Setup, greeting = '') {
      if (draft !== null) return
      setSaved(null)
      setIntro(greeting)
      setNewSet(false)
      setMessage('')
      setDraft(begin(setup, randomUUID()))
    },
    update(blocks: WorkoutSession['blocks'], completed = false) {
      const now = Date.now()
      setNewSet(completed)
      setDraft(current => current && updateBlocks(current, blocks, completed, now))
    },
    addExercise(exercise:WorkoutSession['exercises'][number]) {
      setDraft(current => current && { ...current, exercises:[...current.exercises,exercise] })
    },
    setNote(note:string) {
      setDraft(current => current && { ...current,note })
    },
    setActivities(activities: WorkoutSession['activities']) {
      setDraft(current => current && { ...current, activities })
    },
    skip(id: string) {
      setDraft(current => current && { ...current, plan: current.plan?.filter(t => t.exercise_id !== id) })
    },
    adjust(seconds: -15 | 15 | 'skip') {
      const now = Date.now()
      setDraft(current => current && { ...current, restUntil: adjustRest(current.restUntil, seconds, now) })
    },
    discard() {
      Alert.alert('Discard workout?', 'All unsaved exercises, activities and sets will be permanently removed from this device.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => exit('') },
      ])
    },
  }
}

const Context = createContext<ReturnType<typeof useSessionState> | null>(null)

export function WorkoutProvider({ children }: { children: ReactNode }) {
  const state = useSessionState()
  return <Context.Provider value={state}>{children}</Context.Provider>
}

export function useActiveWorkout() {
  const state = useContext(Context)
  if (!state) throw new Error('Missing workout provider')
  return state
}
