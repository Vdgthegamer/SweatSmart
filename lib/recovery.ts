import { dayKey, localDate } from './dates.ts'
import { muscleName, muscles, estimatedMax, type Muscle } from './training.ts'
import type { LoggedLift } from './progression'
import { matchesDay, splitDays, type Exercise } from './workout.ts'

const hour = 3600000
// A set contributes 0.5–1 based on estimated 1RM relative to the exercise best,
// scaled by stored effort (0.7–1.3). Secondary muscles take half that dose.
// Three typical primary sets need ~48h. Add 4h per equivalent set, capped at 96h.
// Residual work decays linearly between sessions. Backdated logs use local noon.
export function recovery(lifts: LoggedLift[], now: number) {
  const today = dayKey(new Date(now))
  const best = new Map<string,number>()
  for (const s of lifts) {
    const score = estimatedMax(s.weight_kg,s.reps) || s.reps
    const key = s.exercise_id + ':' + (s.weight_kg > 0)
    best.set(key,Math.max(score,best.get(key) ?? 0))
  }
  const groups = new Map<string,Map<string,{time:number; dose:number; volume:number; sets:number}>>()
  for (const s of lifts) {
    const stamp = new Date(s.created_at)
    const date = s.workouts.performed_on
    const time = dayKey(stamp) === date ? stamp.getTime() : Math.min(now,localDate(date).getTime())
    if (date > today || time > now || now-time > 168*hour) continue
    const intensity = (estimatedMax(s.weight_kg,s.reps) || s.reps) / best.get(s.exercise_id + ':' + (s.weight_kg > 0))!
    const primary = muscleName(s.exercises.primary_muscle)
    for (const name of new Set([primary,...s.exercises.secondary_muscles.map(muscleName)])) {
      const sessions = groups.get(name) ?? new Map()
      const row = sessions.get(s.workout_id) ?? { time, dose:0, volume:0, sets:0 }
      row.time = Math.max(time,row.time)
      row.dose += (0.5 + intensity/2) * (1 + (s.feel-3)*0.15) * (name === primary ? 1 : 0.5)
      row.volume += s.weight_kg*s.reps
      row.sets++
      sessions.set(s.workout_id,row)
      groups.set(name,sessions)
    }
  }
  return muscles.map(name => {
    let last = 0, ready = 0, dose = 0, sets = 0, volume = 0
    for (const row of Array.from(groups.get(name)?.values() ?? []).sort((a,b) => a.time-b.time)) {
      dose = row.dose + (ready > row.time ? dose*(ready-row.time)/(ready-last) : 0)
      sets += row.sets
      volume += row.volume
      last = row.time
      ready = last + Math.min(96,36+4*dose)*hour
    }
    const percent = ready <= now ? 100 : Math.floor(100*(now-last)/(ready-last))
    return { name, percent, last, ready, volume, sets }
  })
}

export function readyGroups(rows: ReturnType<typeof recovery>, exercises: Exercise[], split: string | null) {
  const ready = new Set<string>(rows.filter(r => r.percent === 100).map(r => r.name))
  return splitDays(split ?? 'Full Body').map(day => {
    const names = new Set<Muscle>()
    for (const e of exercises) {
      const name = muscleName(e.primary_muscle)
      if (ready.has(name) && matchesDay(e,day)) names.add(name as Muscle)
    }
    return { day, names:[...names] }
  }).filter(row => row.names.length)
}
