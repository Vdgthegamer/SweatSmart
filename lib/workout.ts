import { equipmentKind } from './loadSteps.ts'
import { validActivity, type Activity } from './activities.ts'
import type { Target } from './routines'
import { muscleName } from './training.ts'
import { displayWeight, parseLoad, type Unit } from './weight.ts'

export type Exercise = {
  id: string
  name: string
  equipment: string | null
  primary_muscle: string
  secondary_muscles?: string[]
  movement_type: string
}
export type DraftSet = { weight: string; reps: string; feel: number }
export type Block = {
  note?: string
  exercise: Exercise
  sets: DraftSet[]
  closed?: boolean
  finished?: boolean
  editing?: { index: number; value: DraftSet }
}
export type Draft = {
  note?: string
  activities?: Activity[]
  id: string
  date: string
  type: string
  unit: Unit
  blocks: Block[]
}
export function firstSet(exercise: Exercise): DraftSet {
  return { weight: equipmentKind(exercise) === 'unloaded' ? '0' : '', reps: '', feel: 3 }
}

export function changeSet(block: Block, index: number, value: DraftSet): Block {
  return { ...block, sets: block.sets.map((set, i) => i === index ? value : set) }
}

export function removeSet(block: Block, index: number): Block {
  return {
    ...block,
    closed: block.closed || index === block.sets.length - 1,
    sets: block.sets.filter((_, i) => i !== index),
  }
}

export function privateNotes(draft:Draft) {
  return { p_note:draft.note?.trim() ?? '', p_notes:Object.fromEntries(
    draft.blocks.filter(b=>b.note?.trim()).map(b=>[b.exercise.id,b.note!.trim()])) }
}

export function workoutPayload(draft: Draft) {
  const sets = []
  for (const { exercise, sets: entries } of draft.blocks) {
    for (const [index, entry] of entries.entries()) {
      const label = exercise.name + ', set ' + (index + 1)
      const parsed = validateSet(entry, draft.unit)
      if (!parsed.values) return { error: label + ' ' + parsed.error }
      const { weight_kg, reps } = parsed.values
      sets.push({ exercise_id: exercise.id, weight_kg, reps, feel: entry.feel })
    }
  }
  if (draft.activities && !draft.activities.every(validActivity)) return { error: 'Check your activities.' }
  if (!sets.length && !draft.activities?.length) return { error: 'Add at least one set.' }
  return { payload: { p_id: draft.id, p_day: draft.date, p_type: draft.type, p_sets: sets } }
}

export function validateSet(entry: DraftSet, unit: Unit) {
  const weight_kg = parseLoad({ text: entry.weight, unit })
  const reps = Number(entry.reps)
  if (weight_kg === null) return { error: 'needs a weight of zero or more.' }
  if (!/^\d+$/.test(entry.reps.trim()) || reps < 1 || reps > 2147483647) {
    return { error: 'needs a positive whole number of reps.' }
  }
  if (!Number.isInteger(entry.feel) || entry.feel < 1 || entry.feel > 5) {
    return { error: 'needs a rating from 1 to 5.' }
  }
  return { values: { weight_kg, reps } }
}

const pushPull = ['Push', 'Pull', 'Legs']
const upperLower = ['Upper', 'Lower']
const bro = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core']
const allDays = [...new Set([...pushPull, ...upperLower, ...bro, 'Full Body', 'Other'])]

export function splitDays(split: string | null) {
  switch (split) {
    case 'Push/Pull/Legs': return pushPull
    case 'Upper/Lower': return upperLower
    case 'Bro Split': return bro
    case 'Full Body': return ['Full Body']
    default: return allDays
  }
}

// Other is a free-choice session, independent of the split's routine templates.
export function workoutDays(split: string | null) {
  return [...new Set([...splitDays(split), 'Other'])]
}

export function matchesDay(exercise: Exercise, day: string) {
  const movement = exercise.movement_type
  const muscle = muscleName(exercise.primary_muscle)
  const lowerBody = movement === 'legs' || ['Glutes', 'Quads', 'Hamstrings', 'Calves', 'Shins', 'Adductors', 'Abductors'].includes(muscle)
  switch (day) {
    case 'Full Body': return true
    case 'Upper': return movement === 'push' || (movement === 'pull' && !lowerBody)
    case 'Lower': return lowerBody
    case 'Legs': return movement === 'legs'
    case 'Chest': return muscle === 'Chest'
    case 'Back': return ['Upper back', 'Lower back', 'Lats', 'Traps'].includes(muscle)
    case 'Shoulders': return muscle === 'Shoulders'
    case 'Arms': return ['Biceps', 'Triceps', 'Forearms'].includes(muscle)
    case 'Core': return ['Abs', 'Obliques', 'Hip flexors'].includes(muscle)
    default: return movement === day.toLowerCase()
  }
}

export type PreviousSet = { weight_kg: number; reps: number }

export function quickPicks(previous: PreviousSet[], unit: Unit, step?: number) {
  const weights = previous.length ? previous.map(row => row.weight_kg) : [5, 7.5, 10]
  const reps = previous.length ? previous.map(row => row.reps) : [8, 10, 12]
  return {
    weight: !previous.length && step ? [2, 3, 4].map(n => String(n * step))
      : [...new Set(weights.map(kg => displayWeight(kg, unit)))].slice(0, 3),
    reps: [...new Set(reps.map(String))].slice(0, 3),
  }
}


// Completing a set closes its inputs. Finishing the exercise returns to the workout overview.
export function workoutOptions(draft: Draft & { exercises: Exercise[]; planDay?: string; plan?: Target[] }) {
  const active = draft.blocks.find(block => !block.finished)
  const used = new Set(draft.blocks.map(block => block.exercise.id))
  const available = draft.exercises.filter(exercise => !used.has(exercise.id))
  const day = draft.plan ? draft.planDay : draft.type
  const remaining = available.filter(exercise => !day || day === 'Other' || matchesDay(exercise, day))
  return { active, remaining, available, canFinish: !active && (draft.blocks.length > 0 || !!draft.activities?.length) }
}
