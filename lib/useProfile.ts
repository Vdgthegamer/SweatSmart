import { useEffect, useState } from 'react'
import { useAuth } from './auth'
import type { Unit } from './weight'

type Profile = {
  rest_seconds: number
  units: Unit
  sex: string | null
  split_type: string | null
}
const fields = 'units, sex, split_type, rest_seconds'

export function useProfile(userId: string) {
  const { client } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [draft, setDraft] = useState<Profile | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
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
  }, [client, userId, attempt])

  function resetFeedback() {
    setError('')
    setSaved(false)
  }

  function edit(changes: Partial<Profile>) {
    resetFeedback()
    if (profile) setDraft({ ...(draft ?? profile), ...changes })
  }

  async function save() {
    if (!draft || saving) return
    setSaving(true)
    setError('')
    try {
      const { units, sex, split_type, rest_seconds } = draft
      const { data, error } = await client.from('profiles')
        .update({ units, sex, split_type, rest_seconds })
        .eq('id', userId).select(fields).single<Profile>()
      if (error) throw error
      setProfile(data)
      setDraft(null)
      setSaved(true)
    } catch {
      setError('Could not save your profile. Check your connection and try again.')
    } finally {
      setSaving(false)
    }
  }

  return {
    profile: draft ?? profile, editing: !!draft, saving, saved, error, edit, save,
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
