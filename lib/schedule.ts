import type { Routine } from './routines'
import type { SuggestedRoutine } from './routineTemplates'

export const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export type Plan = Routine | SuggestedRoutine
export type Assignment = { weekday: number; routine_id: string | null; template: string | null }

export function assignment(weekday: number, plan: Plan): Assignment {
  if ('day' in plan) return { weekday, template: plan.name, routine_id: null }
  if (!plan.id) throw new Error('Save this routine before scheduling it.')
  return { weekday, template: null, routine_id: plan.id }
}

export function resolvePlan(row: Assignment | undefined, presets: SuggestedRoutine[], saved: Routine[]) {
  if (!row) return undefined
  return row.routine_id ? saved.find(r => r.id === row.routine_id) : presets.find(r => r.name === row.template)
}

// Repeating assignments describe the current plan. Past dates show actual history.
export function calendarDay(key:string, today:string, trained:boolean, plan?:string) {
  if (trained) return 'Workout'
  if (key < today) return ''
  return plan ? 'Scheduled · '+plan : 'Rest day'
}
