import { achievements, weeklyMilestones, type Badge, type Family, type Secret } from './achievements.ts'
import { weekNumber } from './consistency.ts'
import { dayKey } from './dates.ts'
import { timeline } from './history.ts'
import type { Training } from './useTraining'

const families: [Family, string, number[], string][] = [
  ['giant', 'Iron Giant', [1000, 10000, 100000, 1000000], 'Lift # kg in total, counting every rep.'],
  ['phoenix', 'Unstoppable', [4, 12, 26, 52], 'Meet your weekly training goal # weeks in a row.'],
  ['records', 'Record Breaker', [5, 25, 100, 250], 'Set # personal records.'],
  ['sun', 'Early Bird', [5, 25, 100], 'Finish # workouts before 8 AM.'],
  ['owl', 'Night Owl', [5, 25, 100], 'Finish # workouts after 8 PM.'],
  ['legs', 'Leg Day Loyalist', [10, 50, 100], 'Complete # leg or lower body workouts.'],
  ['explorer', 'Explorer', [25, 50, 100, 150], 'Try # different exercises.'],
  ['goals', 'Goal Crusher', [5, 15, 30, 50], 'Complete # goals.'],
  ['schedule', 'Discipline', [10, 50, 100], 'Complete # scheduled workouts.'],
  ['months', 'Dedication', [3, 6, 12, 24], 'Train in # different calendar months.'],
]
const tiers = ['Bronze', 'Silver', 'Gold', 'Diamond'] as const

export function collection(data: Training, today: string, completed: string[]) {
  const badges: Badge[] = achievements(data, today)
  const sessions = timeline(data.workouts.filter(w => w.performed_on <= today), data.lifts, data.unit)
  const dates: Record<Family,string[]> = {
    giant: [], phoenix: [], records: [], sun: [], owl: [], legs: [], explorer: [],
    goals: completed.map(time => dayKey(new Date(time))).filter(d => d <= today).sort(), schedule: [], months: [],
  }
  const exercises = new Set<string>()
  const months = new Set<string>()
  const weeks = new Map<number, Set<string>>()
  const met: string[] = []
  const scheduled = new Map<number, Set<number>>()
  const volume: number[] = []
  let total = 0
  let previous = ''
  const found: Partial<Record<Secret,string>> = {}
  for (const w of sessions) {
    const day = w.performed_on
    const week = weekNumber(day)
    const days = weeks.get(week) ?? new Set<string>()
    if (!days.has(day) && days.size + 1 === data.goal) met.push(day)
    weeks.set(week, days.add(day))
    if (!months.has(day.slice(0,7))) dates.months.push(day)
    months.add(day.slice(0,7))
    if (previous && Date.parse(day) - Date.parse(previous) >= 30 * 86400000) found.comeback ??= day
    previous = day
    if (day.endsWith('-01-01')) found.newYear ??= day
    if (data.birthday && day >= data.birthday && day.slice(5) === data.birthday.slice(5)) found.birthday ??= day
    if (w.finish_minute != null) {
      if (w.finish_minute < 480) dates.sun.push(day)
      if (w.finish_minute > 1200) dates.owl.push(day)
    }
    const legsOnly = w.sets.length > 0 && w.sets.every(s => s.exercises.movement_type === "legs")
    if (w.sets.length && (legsOnly || /^(legs|lower|leg day|lower body)$/i.test(w.day_type))) dates.legs.push(day)
    if (w.scheduled_days?.length) {
      const done = scheduled.get(week) ?? new Set<number>()
      const weekday = new Date(day).getUTCDay()
      if (!done.has(weekday)) dates.schedule.push(day)
      scheduled.set(week, done.add(weekday))
      if (w.scheduled_days.every(d => done.has(d))) found.perfect ??= day
    }
    const wins = w.blocks.reduce((n,b) => n + b.wins.length, 0)
    if (wins >= 5) found.odds ??= day
    for (let i = 0; i < wins; i++) dates.records.push(day)
    for (const set of w.sets) {
      if (!exercises.has(set.exercise_id)) dates.explorer.push(day)
      exercises.add(set.exercise_id)
      total += set.weight_kg * set.reps
    }
    volume.push(Math.floor(total + 1e-7))
    dates.giant.push(day)
  }
  dates.phoenix = weeklyMilestones(met)
  for (const [metric, name, targets, description] of families) {
    targets.forEach((target, i) => {
      const index = metric === 'giant' ? volume.findIndex(v => v >= target) : target - 1
      const count = metric === 'giant' ? volume.at(-1) ?? 0 : dates[metric].length
      badges.push({ metric, target, tier: tiers[i], title: name + ' ' + ['I','II','III','IV'][i],
        description: description.replace('#', target.toLocaleString('en-US')),
        progress: Math.min(target, count), earned: dates[metric][index] ?? null })
    })
  }
  function secret(metric: Secret, title: string, description: string) {
    badges.push({ metric, title, description, secret: true, tier: 'Legendary',
      progress: found[metric] ? 1 : 0, target: 1, earned: found[metric] ?? null })
  }
  secret('comeback', 'The Comeback', 'Return after a break of at least 30 days.')
  secret('newYear', 'New Year’s Resolution', 'Train on January 1.')
  secret('birthday', 'Birthday Gains', 'Train on your birthday.')
  secret('perfect', 'Perfect Week', 'Complete every scheduled day in a Sunday–Saturday week.')
  secret('odds', 'Against All Odds', 'Set five personal records in one session.')
  found.collector = badges.flatMap(b => b.earned ? [b.earned] : []).sort()[49]
  secret('collector', 'The Collector', 'Earn 50 other badges.')
  return badges
}
