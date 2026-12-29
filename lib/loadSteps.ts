import { displayWeight, type Unit } from './weight.ts'
import type { Exercise, PreviousSet } from './workout'

type Equipment = Pick<Exercise, 'equipment' | 'name'>

export function equipmentKind({ equipment, name }: Equipment) {
  const label = equipment?.trim().toLowerCase() ?? ''
  const fallback = !label || label === 'other' ? name : label
  if (/\bdum(?:b[ -]?)?bells?\b/i.test(fallback)) return 'dumbbell'
  if (/^(barbell|ez[ -]?(curl[ -]?)?bar|trap[ -]?bar)$/i.test(label)) return 'bar'
  if (/^(bodyweight|resistance band|ab wheel|glute-ham developer|roman chair|stability ball)$/.test(label)) return 'unloaded'
  if (/cable|gripper/.test(label)) return 'cable'
  if (/machine/.test(label)) return 'machine'
  return 'other'
}

export type Kind = ReturnType<typeof equipmentKind>
export const standardStep = { kg: 2.5, lb: 5 }
export const increments = { kg: [0.5, 1, 1.25, 2, 2.5, 5, 10], lb: [1, 2.5, 5, 10, 15, 20] }

export function loadStep(exercise: Equipment, unit: Unit, history: PreviousSet[], override?: number) {
  if (override && increments[unit].includes(override)) return override
  const kind = equipmentKind(exercise)
  const standard = standardStep[unit]
  // An old 6 kg entry or a change of display unit must not redefine the dumbbell rack.
  if (kind === 'dumbbell' || kind === 'bar') return standard

  // Infer a machine's spacing only from three consecutive evenly spaced loads.
  const loads = [...new Set(history.map(row => Number(displayWeight(row.weight_kg, unit))))]
    .filter(value => value > 0).slice(0, 3).sort((a, b) => a - b)
  const gap = loads[1] - loads[0]
  if (gap === loads[2] - loads[1] && increments[unit].includes(gap) && loads[0] % gap === 0) return gap
  const small = kind === 'cable' || /curl|raise|fly|extension|kickback|pushdown|adduction|abduction|pec deck/i.test(exercise.name)
  return small ? (unit === 'kg' ? 1 : 2.5) : standard
}

// Move to the next mark in the requested direction, even after typing a nonstandard value.
export function moveLoad(value: number, ticks: number, step: number) {
  const index = ticks > 0 ? Math.floor(value / step) : Math.ceil(value / step)
  return ticks === 0 ? value : Math.max(0, (index + ticks) * step)
}
