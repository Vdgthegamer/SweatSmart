import { cleanName } from './displayName.ts'
import { parseKg, type Unit } from './weight.ts'

export type SetupProfile = {
  birthday: string | null
  display_name: string | null
  onboarding_completed: boolean
  onboarding_step: number
  units: Unit
  sex: string | null
  bodyweight_kg: number | null
  split_type: string | null
  weekly_goal: number | null
}
export const finish = 7

export function setupChange(profile: SetupProfile, text: string | null, direction: 'next' | 'back' | 'skip') {
  const step = profile.onboarding_step
  const next = direction === 'skip' ? finish : step + (direction === 'back' ? -1 : 1)
  const patch: Partial<SetupProfile> = { onboarding_step: Math.min(next,6), onboarding_completed: next === finish }
  if (direction === 'next' && step === 0) patch.display_name = cleanName(text ?? profile.display_name)
  if (direction === 'next' && step === 2) {
    if (!profile.sex) return { error: 'Choose a sex or select Prefer not to say.' }
    const kg = text === null ? profile.bodyweight_kg : parseKg({ text, unit: profile.units })
    if (kg === null) return { error: profile.units === 'kg' ? 'Enter 20–300 kg.' : 'Enter 44.10–661.38 lb.' }
    patch.bodyweight_kg = kg
  }
  if (direction === 'next' && step === 3 && !profile.split_type) return { error: 'Choose a split.' }
  if (direction === 'next' && step === 4 && !profile.weekly_goal) return { error: 'Choose your weekly training goal.' }
  return { next, profile: { ...profile, ...patch } }
}
