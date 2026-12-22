import type { Accent } from './accents'

export const fitnessGoals = ['Build muscle','Get stronger','Improve endurance','Manage weight','Stay active']
export const experienceLevels = ['Beginner','Intermediate','Advanced']
export const avatarLimit = 100000

export type Athlete = {
  username: string | null
  bio: string | null
  height_cm: number | string | null
  fitness_goal: string | null
  experience: string | null
  favourite_exercise: string | null
  banner: Accent
  avatar: string | null
  featured_badges: string[]
}

// Only submit edited fields. Avoid overwriting badges pinned on another screen.
export function athleteChanges(draft: Partial<Athlete>) {
  const changes = { ...draft }
  if (draft.username !== undefined) {
    const handle = draft.username?.trim().toLowerCase() || null
    if (handle && !/^[a-z0-9_]{3,24}$/.test(handle)) {
      return { error:'Use 3–24 letters, digits or underscores for your username.' }
    }
    changes.username = handle
  }
  if (draft.height_cm !== undefined) {
    const raw = String(draft.height_cm ?? '').trim().replace(',','.')
    if (raw && (!/^\d{1,3}(\.\d)?$/.test(raw) || Number(raw) < 30 || Number(raw) > 300)) {
      return { error:'Enter a height of 30–300 cm with at most one decimal place.' }
    }
    changes.height_cm = raw ? Number(raw) : null
  }
  if (draft.bio !== undefined) changes.bio = draft.bio?.trim() || null
  if (draft.favourite_exercise !== undefined) changes.favourite_exercise = draft.favourite_exercise?.trim() || null
  if (draft.avatar && (!draft.avatar.startsWith('/9j/') || draft.avatar.length > avatarLimit)) {
    return { error:'Choose a smaller JPEG profile picture.' }
  }
  return { changes }
}
