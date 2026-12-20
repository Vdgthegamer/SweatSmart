import { estimatedMax, type Lift } from './training.ts'

export type LoggedLift = Lift & { workout_id: string; created_at: string; feel: number }

export function sessions(lifts: LoggedLift[], id: string, from: string, to: string) {
  const groups = new Map<string, LoggedLift[]>()
  for (const lift of lifts) {
    const day = lift.workouts.performed_on
    if (lift.exercise_id !== id || day < from || day > to) continue
    const sets = groups.get(lift.workout_id) ?? []
    sets.push(lift)
    groups.set(lift.workout_id, sets)
  }
  return Array.from(groups, ([key, sets]) => {
    sets.sort((a,b) => Date.parse(a.created_at) - Date.parse(b.created_at))
    return { key, sets, day: sets[0].workouts.performed_on,
      weight: Math.max(...sets.map(s => s.weight_kg)),
      reps: Math.max(...sets.map(s => s.reps)),
      volume: sets.reduce((sum,s) => sum + s.weight_kg * s.reps, 0),
      max: Math.max(...sets.map(s => estimatedMax(s.weight_kg,s.reps))) }
  }).sort((a,b) => a.day.localeCompare(b.day) || Date.parse(a.sets[0].created_at) - Date.parse(b.sets[0].created_at))
}
