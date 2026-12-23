import type { Activity } from './activities'
import type { LoggedLift } from './progression.ts'
import { scores } from './highlights.ts'
import type { Unit } from './weight.ts'

export type WorkoutRow = { session_note?:string; exercise_notes?:Record<string,string>; activities?: Activity[]; finish_minute?: number | null; scheduled_days?: number[] | null; id: string; day_type: string; performed_on: string; duration_seconds: number | null }

export function duration(start: number | undefined, now: number) {
  return start === undefined ? null : Math.max(0,Math.floor((now-start)/1000))
}

// Rebuild PRs in session order so deleting a previous best also corrects later dates.
// A first session is entirely baseline. Count each improved metric once per exercise/session.
export function timeline(workouts: WorkoutRow[], lifts: LoggedLift[], unit: Unit) {
  const groups = new Map<string,LoggedLift[]>()
  for (const lift of lifts) {
    const list = groups.get(lift.workout_id) ?? []
    list.push(lift)
    groups.set(lift.workout_id,list)
  }
  const best = new Map<string,number[]>()
  return workouts.map(w => ({
    ...w, sets:(groups.get(w.id) ?? []).sort((a,b) => a.created_at.localeCompare(b.created_at)),
  })).sort((a,b) => a.performed_on.localeCompare(b.performed_on) ||
    (a.sets[0]?.created_at ?? '').localeCompare(b.sets[0]?.created_at ?? '') || a.id.localeCompare(b.id))
    .map(w => {
      const byExercise = new Map<string,LoggedLift[]>()
      for (const set of w.sets) {
        const list = byExercise.get(set.exercise_id) ?? []
        list.push(set)
        byExercise.set(set.exercise_id,list)
      }
      const blocks = Array.from(byExercise,([id,sets]) => {
        const prior = best.get(id)
        const values = sets.map(set => scores(set,unit))
        const peak = ['Weight','Reps','Est. 1RM'].map((label,i) => ({
          label, value:Math.max(...values.map(v=>v[i])),
        }))
        const wins = peak.flatMap((p,i) => prior && p.value > prior[i] ? [{ ...p, previous:prior[i] }] : [])
        best.set(id,peak.map((p,i)=> Math.max(p.value,prior?.[i] ?? 0)))
        return { id, name:sets[0].exercises.name, sets, wins }
      })
      return { ...w, blocks }
    })
}

export function repeatPlan(workout: ReturnType<typeof timeline>[number]) {
  return workout.blocks.map(b => ({
    exercise_id:b.id, target_sets:b.sets.length,
    target_reps_min:Math.min(...b.sets.map(s=>s.reps)), target_reps_max:Math.max(...b.sets.map(s=>s.reps)),
  }))
}
