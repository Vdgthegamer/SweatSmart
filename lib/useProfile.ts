import { useEffect, useState } from 'react'
import { useAuth } from './auth'
import { displayWeight, parseKg, weightUpdate, type Entry, type Unit } from './weight'

type Profile = {
  units: Unit
  bodyweight_kg: number | null
  sex: string | null
  split_type: string | null
}
const fields = 'units, bodyweight_kg, sex, split_type'

export function useProfile(userId: string) {
  const { client } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [entry, setEntry] = useState<Entry | null>(null)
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
    if (profile) setProfile({ ...profile, ...changes })
  }

  const kg = entry ? parseKg(entry) : profile?.bodyweight_kg ?? null
  const weight = entry && entry.unit === profile?.units
    ? entry.text
    : displayWeight(kg, profile?.units ?? 'kg')

  function changeUnit(units: Unit) {
    if (units === profile?.units) return
    if (entry && kg === null && entry.text.trim()) {
      setError('Enter a valid bodyweight or clear the field before switching units.')
      return
    }
    edit({ units })
  }

  async function save() {
    if (!profile || saving) return
    setSaved(false)
    const update = weightUpdate(entry)
    if (!update || kg === null || kg < 20 || kg > 300) {
      setError(profile.units === 'kg'
        ? 'Enter a bodyweight between 20 and 300 kg.'
        : 'Enter the equivalent of 20–300 kg. For two decimal places, use 44.10–661.38 lb.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const { units, sex, split_type } = profile
      const { data, error } = await client.from('profiles')
        .update({ units, sex, split_type, ...update })
        .eq('id', userId).select(fields).single<Profile>()
      if (error) throw error
      setProfile(data)
      setEntry(null)
      setSaved(true)
    } catch {
      setError('Could not save your profile. Check your connection and try again.')
    } finally {
      setSaving(false)
    }
  }

  return {
    profile, saving, saved, error, weight, changeUnit, edit, save,
    retry() {
      setError('')
      setAttempt(n => n + 1)
    },
    changeWeight(text: string) {
      if (!profile) return
      resetFeedback()
      setEntry({ text, unit: profile.units })
    },
  }
}
