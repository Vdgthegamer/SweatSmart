import { achievements } from './achievements.ts'
import { estimatedMax, type Lift } from './training.ts'
import { displayWeight, type Unit } from './weight.ts'
import { validateSet, type Block, type Draft, type PreviousSet } from './workout.ts'

export type History = {
  completed?: string[]
  days: string[]
  lifts: Pick<Lift, 'workouts' | 'exercise_id' | 'weight_kg' | 'reps'>[]
}

const metrics = ['Weight', 'Reps', 'Estimated 1RM'] as const
export type PersonalBest = {
  metric: typeof metrics[number]
  previous: number
  value: number
  suffix: string
  name: string
  index: number
}

export function scores({ weight_kg, reps }: PreviousSet, unit: Unit) {
  // Compare at display precision so converting a suggested load cannot create a PR.
  const load = Number(displayWeight(weight_kg, unit))
  return [load, reps, Number(estimatedMax(load, reps).toFixed(2))]
}

export function setRecords(block: Block, draft: Pick<Draft, 'date' | 'unit'>, history: History | null) {
  const prior = history?.lifts.filter(row =>
    row.exercise_id === block.exercise.id && row.workouts.performed_on <= draft.date)
  // A whole first session establishes a baseline, even if later sets are heavier.
  if (!prior?.length) return []
  const best = [0, 0, 0]
  for (const row of prior) {
    scores(row, draft.unit).forEach((value, i) => { best[i] = Math.max(best[i], value) })
  }
  const results: PersonalBest[] = []
  const completed = block.closed ? block.sets : block.sets.slice(0, -1)
  completed.forEach((entry, index) => {
    const { values } = validateSet(entry, draft.unit)
    if (!values) return
    scores(values, draft.unit).forEach((value, i) => {
      if (value <= best[i]) return
      results.push({ metric: metrics[i], name: block.exercise.name, index, previous: best[i],
        value, suffix: metrics[i] === 'Reps' ? 'reps' : draft.unit })
      best[i] = value
    })
  })
  return results
}

export function highlights(draft: Draft, history: History, today: string) {
  const before = achievements(history, today)
  const additions = draft.blocks.flatMap(block => block.sets.map(() => ({
    exercise_id: block.exercise.id, workouts: { performed_on: draft.date },
  })))
  const after = achievements({ days: [...history.days, draft.date], lifts: [...history.lifts, ...additions] }, today)
  const unlocked = after.filter((badge, i) => badge.earned && !before[i].earned)
  const records = draft.blocks.flatMap(block => {
    const winners = new Map<string, PersonalBest>()
    for (const record of setRecords(block, draft, history)) {
      const previous = winners.get(record.metric)?.previous ?? record.previous
      winners.set(record.metric, { ...record, previous })
    }
    return [...winners.values()]
  })
  return { unlocked, records }
}
