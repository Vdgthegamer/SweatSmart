import { weekNumber } from './consistency.ts'
import { timeline } from './history.ts'
import { historyCard } from './shareCard.ts'
import { distribution } from './training.ts'
import type { Training } from './useTraining'

export function weekBounds(today: string, offset: number) {
  const sunday = (weekNumber(today) + offset) * 7 - 4
  const date = (n: number) => new Date((sunday+n)*86400000).toISOString().slice(0,10)
  return { start: date(0), end: date(6) }
}

export function weeklyRecap(data: Training, today: string, offset: number) {
  const { start, end } = weekBounds(today, offset)
  const until = end < today ? end : today
  // Compute baselines across history before restricting the results to this week.
  const sessions = timeline(data.workouts, data.lifts, data.unit)
    .filter(w => w.performed_on >= start && w.performed_on <= until)
  if (!sessions.length) return null
  const days = [...new Set(sessions.map(w => w.performed_on))]
  const activities = sessions.flatMap(w => w.activities ?? [])
  const blocks = sessions.flatMap(w => w.blocks)
  const map = distribution(data.lifts, start, until)
  const card = historyCard({ ...sessions[0], performed_on: start, day_type: 'Weekly recap', blocks, activities }, data.unit)
  card.title = 'Weekly recap'
  card.stats = [
    { label:'Workouts', value:sessions.length }, { label:'Days', value:days.length },
    card.sets ? { label:'Sets', value:card.sets } : { label:'Minutes', value:card.minutes },
    { label:'PRs', value:card.records.length },
  ]
  return { days, card, map, count:sessions.length, activities, goal:data.goal }
}
