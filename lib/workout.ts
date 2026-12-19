import { parseLoad, type Unit } from './weight.ts'

export type Exercise = {
  id: string
  name: string
  equipment: string | null
  primary_muscle: string
  movement_type: string
}
export type DraftSet = { weight: string; reps: string; feel: number }
export type Block = { exercise: Exercise; sets: DraftSet[] }
export type Draft = {
  id: string
  date: string
  type: string
  unit: Unit
  blocks: Block[]
}
export function firstSet(exercise: Exercise): DraftSet {
  return { weight: exercise.equipment === 'Bodyweight' ? '0' : '', reps: '', feel: 3 }
}

export function workoutPayload(draft: Draft) {
  const sets = []
  for (const { exercise, sets: entries } of draft.blocks) {
    for (const [index, entry] of entries.entries()) {
      const label = exercise.name + ', set ' + (index + 1)
      const weight_kg = parseLoad({ text: entry.weight, unit: draft.unit })
      const reps = Number(entry.reps)
      if (weight_kg === null) return { error: label + ' needs a weight of zero or more.' }
      if (!/^\d+$/.test(entry.reps.trim()) || reps < 1 || reps > 2147483647) {
        return { error: label + ' needs a positive whole number of reps.' }
      }
      if (!Number.isInteger(entry.feel) || entry.feel < 1 || entry.feel > 5) {
        return { error: label + ' needs an effort rating from 1 to 5.' }
      }
      sets.push({ exercise_id: exercise.id, weight_kg, reps, feel: entry.feel })
    }
  }
  if (!sets.length) return { error: 'Add at least one set.' }
  return { payload: { p_id: draft.id, p_day: draft.date, p_type: draft.type, p_sets: sets } }
}
