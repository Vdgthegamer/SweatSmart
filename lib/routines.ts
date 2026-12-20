import type { Draft } from './workout'

export type Target = { exercise_id: string; target_sets: number; target_reps_min: number; target_reps_max: number }
export type Routine = { id?: string; name: string; items: Target[] }

export function fromWorkout(draft: Draft): Routine {
  return { name: draft.type, items: draft.blocks.map(({ exercise, sets }) => {
    const reps = sets.map(s => Number(s.reps))
    return { exercise_id: exercise.id, target_sets: sets.length,
      target_reps_min: Math.min(...reps), target_reps_max: Math.max(...reps) }
  }) }
}

export function validTarget(t: Target) {
  return !!t.exercise_id && [t.target_sets, t.target_reps_min, t.target_reps_max]
    .every(n => Number.isInteger(n) && n > 0 && n <= 2147483647) && t.target_reps_max >= t.target_reps_min
}

export function targetText(t: Target) {
  return t.target_sets + ' × ' + t.target_reps_min +
    (t.target_reps_min === t.target_reps_max ? '' : '–' + t.target_reps_max) + ' reps'
}
