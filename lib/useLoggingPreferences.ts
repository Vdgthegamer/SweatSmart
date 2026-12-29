import * as SecureStore from 'expo-secure-store'
import { useState } from 'react'
import { Alert } from 'react-native'
import type { Kind } from './loadSteps'
import type { Unit } from './weight'

type Preferences = { suggestions: boolean; steps: Partial<Record<`${Kind}.${Unit}`, number>> }

function read(key: string): Preferences {
  try {
    const raw = SecureStore.getItem(key)
    if (raw) {
      const saved: Preferences = JSON.parse(raw)
      return { suggestions: saved.suggestions !== false, steps: saved.steps ?? {} }
    }
  } catch { /* Continue with defaults if local storage isn't available. */ }
  return { suggestions: true, steps: {} }
}

// WorkoutProvider is keyed by the signed-in account. Each device can have a different rack.
export function useLoggingPreferences(userId?: string) {
  const key = 'sweatsmart.logging.' + userId
  const [prefs, setPrefs] = useState<Preferences>(() => read(key))
  function save(next: Preferences) {
    setPrefs(next)
    try {
      if (userId) SecureStore.setItem(key, JSON.stringify(next))
    } catch {
      Alert.alert('Changed for now', 'Could not save your logging preference on this device.')
    }
  }
  return {
    ...prefs,
    setSuggestions: (suggestions: boolean) => save({ ...prefs, suggestions }),
    setStep: (kind: Kind, unit: Unit, step?: number) =>
      save({ ...prefs, steps: { ...prefs.steps, [kind + '.' + unit]: step } }),
  }
}
