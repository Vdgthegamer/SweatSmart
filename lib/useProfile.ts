import { athleteChanges, type Athlete } from './athlete'
import { useNotifications } from '../lib/notifications'
import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { cleanName } from './displayName'
import { useAuth } from './auth'
import type { Unit } from './weight'

export type Profile = Athlete & {
  birthday: string | null
  display_name: string | null
  weekly_goal: number | null
  rest_seconds: number
  units: Unit
  sex: string | null
  split_type: string | null
}
const fields = 'username,bio,height_cm,fitness_goal,experience,favourite_exercise,banner,avatar,featured_badges,birthday, display_name, units, sex, split_type, rest_seconds, weekly_goal'

export function useProfile(userId: string) {
  const notifications = useNotifications()
  const { client } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [draft, setDraft] = useState<Partial<Profile> | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useFocusEffect(useCallback(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const { data, error } = await client.from('profiles').select(fields)
          .eq('id', userId).abortSignal(controller.signal).single<Profile>()
        if (error) throw error
        if (!controller.signal.aborted) setProfile(data)
      } catch {
        if (!controller.signal.aborted) setError('Could not load your profile. Check your connection and retry.')
      }
    }
    void load()
    return () => controller.abort()
  }, [client, userId, attempt]))

  function resetFeedback() {
    setError('')
    setSaved(false)
  }

  function edit(changes: Partial<Profile>) {
    resetFeedback()
    if (profile) setDraft(current => ({ ...current, ...changes }))
  }

  async function save() {
    if (!draft || saving) return
    if (!Object.keys(draft).length) {
      setDraft(null)
      return
    }
    const normalized = athleteChanges(draft)
    if (!normalized.changes) {
      setError(normalized.error)
      return
    }
    setSaving(true)
    setError('')
    try {
      const changes = draft.display_name === undefined
        ? normalized.changes
        : { ...normalized.changes, display_name: cleanName(draft.display_name) }
      const { data, error } = await client.from('profiles')
        .update(changes)
        .eq('id', userId).select(fields).single<Profile>()
      if (error?.code === '23505') {
        setError('That username is already taken. Try another.')
        return
      }
      if (error) throw error
      setProfile(data)
      setDraft(null)
      notifications.refresh()
      setSaved(true)
    } catch {
      setError('Could not save your profile. Check your connection and try again.')
    } finally {
      setSaving(false)
    }
  }

  return {
    profile: profile && draft ? { ...profile, ...draft } : profile, editing: !!draft, saving, saved, error, edit, save,
    cancel() {
      resetFeedback()
      setDraft(null)
    },
    retry() {
      setError('')
      setAttempt(n => n + 1)
    },
  }
}
