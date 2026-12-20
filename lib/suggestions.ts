// SetFields displays comfort 1 (very hard) to 5 (easy). Stored feel = 6 - comfort:
// 1–2 easy, 3 moderate, 4 challenging, 5 too hard.
import { kgPerPound, type Unit } from './weight.ts'
import type { Target } from './routines'
import type { Exercise } from './workout'

export const range = { min: 8, max: 12 }
type Logged = { weight_kg: number; reps: number; feel: number }

// Current sets in logging order, history newest first. Decline to guess with no baseline.
export function suggest(exercise: Exercise, unit: Unit, current: Logged[], history: Logged[], target?: Target) {
  const last = current.at(-1) ?? history[0]
  if (!last) return null
  const { weight_kg, reps, feel } = last
  const min = target?.target_reps_min ?? range.min
  const max = target?.target_reps_max ?? range.max
  const hard = feel === 5 || reps < min
  if (['Bodyweight', 'Resistance band', 'Ab wheel', 'Glute-ham developer', 'Roman chair', 'Stability ball'].includes(exercise.equipment ?? '')) {
    const next = Math.max(1, reps + (hard ? -1 : 1))
    // Don't push a struggling user to meet a planned minimum.
    if (target && next < min) return null
    if (target && next > max) return { weightKg: null, reps: max, reason: 'Stay within the routine target' }
    return { weightKg: null, reps: next, reason: hard ? 'Ease back one rep' : 'Try one more rep' }
  }
  const small = /dumbbell|cable|gripper/i.test(exercise.equipment ?? '') ||
    /curl|raise|fly|extension|kickback|pushdown|adduction|abduction|pec deck/i.test(exercise.name)
  const scale = unit === 'kg' ? 1 : kgPerPound
  const step = unit === 'kg' ? small ? 1 : 2.5 : small ? 2.5 : 5
  const load = weight_kg / scale
  const result = (weight: number, count: number, reason: string) =>
    ({ weightKg: weight * scale, reps: count, reason })
  if (hard) {
    const lower = Math.round(load * 0.925 / step) * step
    const reduce = lower > 0 && lower >= load * 0.9 - 1e-6 && lower <= load * 0.95 + 1e-6
    if (target && reps < min) return null
    return result(reduce ? lower : load, min,
      (feel === 5 ? 'Very hard' : 'Below ' + min + ' reps') + (reduce ? ' · Try a lighter set' : ' · Keep the load if comfortable'))
  }
  if (reps >= Math.max(max, range.max) && feel <= 3) {
    const next = (Math.floor(load / step + 1e-6) + 1) * step
    return result(next, min, (feel < 3 ? 'Easy' : 'Moderate') + ' · Try +' + Number((next - load).toFixed(2)) + ' ' + unit)
  }
  return result(load, Math.min(reps + 1, max), reps >= max ? 'Consolidate at ' + max : 'Same load · Try one more rep')
}
