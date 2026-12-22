import type { WorkoutRow } from './history'

export const cardio = ['Running', 'Walking', 'Cycling', 'Swimming', 'Rowing', 'Elliptical', 'Stairs', 'Jump rope', 'Other cardio']
export const types = [...cardio, 'Mobility', 'Stretching', 'Yoga', 'Other']
export const intensities = ['Easy', 'Moderate', 'Hard']
export type Activity = {
  name: string
  minutes: number
  km: number | null
  kcal: number | null
  intensity: string
  notes: string
}

export function validActivity(a: Activity) {
  return !!a && types.includes(a.name) && intensities.includes(a.intensity)
    && Number.isInteger(a.minutes) && a.minutes >= 1 && a.minutes <= 1440
    && (a.km === null || (cardio.includes(a.name) && Number.isFinite(a.km) && a.km >= 0.001 && a.km <= 2000))
    && (a.kcal === null || (Number.isInteger(a.kcal) && a.kcal >= 0 && a.kcal <= 50000))
    && typeof a.notes === 'string' && a.notes.length <= 500
}

export function activityText(a: Activity) {
  return [a.name, a.minutes + ' min', a.km && a.km + ' km', a.kcal !== null && a.kcal + ' kcal',
    a.intensity].filter(Boolean).join(' · ')
}

export function workoutText(sets: number, activities: Activity[] = []) {
  return [sets ? sets + (sets === 1 ? ' set' : ' sets') : '',
    activities.length ? activities.reduce((n,a) => n + a.minutes,0) + ' min' : ''].filter(Boolean).join(' · ')
}

export function cardioStats(rows: WorkoutRow[], from: string, to: string, filter = 'All') {
  const byType = new Map<string, number>()
  const daily = new Map<string, number>()
  let minutes = 0, km = 0, timed = 0, sessions = 0
  for (const row of rows) {
    const day = row.performed_on
    if (day < from || day > to) continue
    const entries = row.activities?.filter(a => cardio.includes(a.name) && (filter === 'All' || a.name === filter))
    if (!entries?.length) continue
    sessions++
    for (const a of entries) {
      minutes += a.minutes
      byType.set(a.name, (byType.get(a.name) ?? 0) + a.minutes)
      daily.set(day, (daily.get(day) ?? 0) + a.minutes)
      if (a.km) {
        km += a.km
        timed += a.minutes
      }
    }
  }
  const seconds = km ? Math.round(timed * 60 / km) : 0
  const pace = seconds ? Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2,'0') : null
  return { sessions, minutes, km, pace, byType: [...byType], daily: [...daily].sort(([a],[b]) => a.localeCompare(b)) }
}
