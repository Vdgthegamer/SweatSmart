import { weekNumber } from './consistency.ts'
import type { Lift } from './training'

const goals = [
  ['workouts', 1, 'First workout', 'Bronze'],
  ['workouts', 10, 'Double digits', 'Silver'],
  ['workouts', 50, 'Fifty strong', 'Gold'],
  ['sets', 10, 'Finding your rhythm', 'Bronze'],
  ['sets', 100, 'Century club', 'Silver'],
  ['sets', 500, 'Five hundred sets', 'Gold'],
  ['exercises', 3, 'Branching out', 'Bronze'],
  ['exercises', 10, 'Explorer', 'Silver'],
  ['exercises', 20, 'All-rounder', 'Gold'],
  ['weeks', 2, 'Back for more', 'Bronze'],
  ['weeks', 4, 'Steady pace', 'Silver'],
  ['weeks', 12, 'Built a habit', 'Gold'],
] as const

type Metric = typeof goals[number][0]

const describe: Record<Metric, (target: number) => string> = {
  workouts: n => n === 1 ? 'Save your first workout.' : `Complete ${n} workouts.`,
  sets: n => `Log ${n} sets across your workouts.`,
  exercises: n => `Try ${n} different exercises.`,
  weeks: n => `Train at least once a week for ${n} weeks in a row.`,
}

// Each entry is the first day the user reached that count, even after a streak ends.
export function weeklyMilestones(days: string[]) {
  const dates: string[] = []
  let previous = -Infinity
  let streak = 0
  for (const day of days) {
    const week = weekNumber(day)
    if (week === previous) continue
    streak = week === previous + 1 ? streak + 1 : 1
    if (streak > dates.length) dates.push(day)
    previous = week
  }
  return dates
}

export function achievements(history: { days: string[]; lifts: Pick<Lift, 'workouts' | 'exercise_id'>[] }, today: string) {
  const workouts = history.days.filter(day => day <= today).sort()
  const lifts = history.lifts.filter(lift => lift.workouts.performed_on <= today)
    .sort((a, b) => a.workouts.performed_on.localeCompare(b.workouts.performed_on))
  const seen = new Set<string>()
  const exercises: string[] = []
  const sets: string[] = []
  for (const lift of lifts) {
    const day = lift.workouts.performed_on
    sets.push(day)
    if (!seen.has(lift.exercise_id)) exercises.push(day)
    seen.add(lift.exercise_id)
  }
  const dates = { workouts, sets, exercises, weeks: weeklyMilestones(workouts) }
  return goals.map(([metric, target, title, tier]) => {
    const progress = Math.min(target, dates[metric].length)
    return {
      metric, target, title, tier, progress, description: describe[metric](target),
      earned: progress === target ? dates[metric][target - 1] : null,
    }
  })
}

export type Tier = 'Bronze' | 'Silver' | 'Gold' | 'Diamond' | 'Legendary'
export type Family = 'giant' | 'phoenix' | 'records' | 'sun' | 'owl' | 'legs' | 'explorer' | 'goals' | 'schedule' | 'months'
export type Secret = 'comeback' | 'newYear' | 'birthday' | 'perfect' | 'odds' | 'collector'
export type Badge = {
  metric: Metric | Family | Secret
  title: string; description: string; progress: number; target: number
  tier: Tier; earned: string | null; secret?: boolean
}
export const badgeKey = (badge: Badge) => badge.metric + '-' + badge.target
export const rarity = { Bronze: 'Common', Silver: 'Uncommon', Gold: 'Rare', Diamond: 'Epic', Legendary: 'Legendary' }
