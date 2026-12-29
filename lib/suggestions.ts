// Comfort 1 (very hard) to 5 (easy) is stored as feel = 6 - comfort.
import { displayWeight, kgPerPound, type Unit } from './weight.ts'
import { equipmentKind, loadStep, moveLoad } from './loadSteps.ts'
import type { Target } from './routines'
import type { Exercise, PreviousSet } from './workout'

export const range = { min: 8, max: 12 }
type Logged = PreviousSet & { feel: number }
export type HistorySet = Logged & { workout_id: string }

// Sets saved together can share a timestamp. Use the hardest working set at the
// highest load rather than letting a random UUID decide which set was last.
function recentWorkouts(history: HistorySet[]) {
  const sessions = new Map<string, Logged>()
  for (const row of history) {
    const prior = sessions.get(row.workout_id)
    if (!prior && sessions.size === 3) continue
    if (!prior || row.weight_kg > prior.weight_kg) sessions.set(row.workout_id, row)
    else if (row.weight_kg === prior.weight_kg) {
      sessions.set(row.workout_id, { ...row, reps: Math.min(prior.reps, row.reps), feel: Math.max(prior.feel, row.feel) })
    }
  }
  return [...sessions.values()]
}

export function suggest(exercise: Exercise, unit: Unit, current: Logged[], history: HistorySet[],
  target?: Target, step = loadStep(exercise, unit, history)) {
  const past = recentWorkouts(history)
  const last = current.at(-1) ?? past[0]
  if (!last) return null

  const { reps, feel } = last
  const min = target?.target_reps_min ?? range.min
  const max = target?.target_reps_max ?? range.max
  const kind = equipmentKind(exercise)
  const scale = unit === 'kg' ? 1 : kgPerPound
  const load = Number(displayWeight(last.weight_kg, unit))
  const unloaded = kind === 'unloaded'
  if (!unloaded && load <= 0) return null
  const result = (weight: number, count: number, reason: string) => ({
    weightKg: unloaded ? null : weight * scale,
    reps: Math.min(count, target ? max : 2147483647),
    reason,
  })
  if (target && reps < min) return null
  const previous = current.at(-2)
  const fatigued = previous && previous.weight_kg === last.weight_kg && previous.reps > reps
  const hard = feel >= 4 || fatigued || reps < min

  if (kind === 'dumbbell' && load % step !== 0) {
    const lower = moveLoad(load, -1, step)
    return lower > 0 ? result(lower, reps, 'Nearest lighter dumbbell on your rack.') : null
  }
  if (hard) {
    const lower = moveLoad(load, -1, step)
    if (!unloaded && feel === 5 && lower > 0) {
      return result(lower, Math.min(min, reps), 'Very hard set. Try one step lighter.')
    }
    const floor = target ? min : 1
    const count = Math.max(floor, reps - (feel === 5 || fatigued ? 1 : 0))
    if (feel === 5 && count >= reps) return null
    return result(load, count, fatigued ? 'Reps dropped. Leave a little in reserve.'
      : feel >= 4 ? 'That was hard. Keep it manageable.' : 'Below the usual range. Repeat if comfortable.')
  }
  if (current.length) {
    return result(load, reps, 'Match your last set if it still feels comfortable.')
  }

  // Progress between sessions, never just because one set went well.
  const consistent = past.length >= 2 && past.every(set =>
    Number(displayWeight(set.weight_kg, unit)) === load && set.feel <= 3 && set.reps >= Math.min(reps, max))
  if (consistent && !unloaded && reps >= max) {
    const next = moveLoad(load, 1, step)
    return result(next, min, `Reached ${max} reps in ${past.length} workouts. Try +${Number((next - load).toFixed(2))} ${unit} if comfortable.`)
  }
  if (consistent && (reps < max || (unloaded && !target))) {
    return result(load, reps + 1, `Steady across ${past.length} workouts. Try one more rep.`)
  }
  return result(load, reps, 'Repeat your last workout’s effort before increasing.')
}
