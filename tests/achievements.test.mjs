import assert from 'node:assert/strict'
import test from 'node:test'
import { achievements } from '../lib/achievements.ts'

const today = '2026-02-01'
const lift = (exercise_id, performed_on) => ({ exercise_id, workouts: { performed_on } })
const badge = (badges, metric, target) => badges.find(b => b.metric === metric && b.target === target)

test('no badges from empty or future history', () => {
  for (const days of [[], ['2026-02-02']]) {
    const badges = achievements({ days, lifts: days.map(day => lift('press', day)) }, today)
    assert.equal(badges.length, 12)
    assert.ok(badges.every(b => b.earned === null && b.progress === 0))
  }
})

test('same-day workouts count separately and backdated entries set the earliest earned date', () => {
  const days = [...Array(9).fill(today), '2026-01-01']
  const badges = achievements({ days, lifts: [] }, today)
  assert.equal(badge(badges, 'workouts', 1).earned, '2026-01-01')
  assert.equal(badge(badges, 'workouts', 10).earned, today)
  assert.equal(badge(badges, 'workouts', 1).progress, 1)
  assert.equal(days[0], today)
  const afterDelete = achievements({ days: days.slice(1), lifts: [] }, today)
  assert.equal(badge(afterDelete, 'workouts', 10).earned, null)
})

test('sets count repeated lifts but exercise milestones require distinct IDs', () => {
  const lifts = [lift('row', today), lift('curl', today), ...Array(9).fill(lift('press', '2026-01-01'))]
  const badges = achievements({ days: [today, '2026-01-01'], lifts }, today)
  assert.equal(badge(badges, 'sets', 10).earned, today)
  assert.equal(badge(badges, 'sets', 100).progress, 11)
  assert.equal(badge(badges, 'exercises', 3).earned, today)
  assert.equal(badge(badges, 'exercises', 10).progress, 3)
})

test('Sunday weeks cross New Year, ignore repeats and preserve the best run after gaps', () => {
  const days = ['2026-01-26', '2026-01-05', '2026-01-01', '2025-12-29', '2025-12-27', '2025-12-27']
  const badges = achievements({ days, lifts: [] }, today)
  assert.equal(badge(badges, 'weeks', 2).earned, '2025-12-29')
  assert.equal(badge(badges, 'weeks', 4).progress, 3)
  assert.equal(badge(badges, 'weeks', 4).earned, null)
})

test('each category retains three separate medals when fully unlocked', () => {
  const days = Array.from({ length: 50 }, (_, i) =>
    new Date(Date.parse(today) - i * 7 * 86400000).toISOString().slice(0, 10))
  const lifts = Array.from({ length: 500 }, (_, i) => lift(String(i % 20), days[i % days.length]))
  const badges = achievements({ days, lifts }, today)
  for (const metric of ['workouts', 'sets', 'exercises', 'weeks']) {
    const medals = badges.filter(b => b.metric === metric && b.earned)
    assert.deepEqual(medals.map(b => b.tier), ['Bronze', 'Silver', 'Gold'])
    assert.ok(medals[0].target < medals[1].target && medals[1].target < medals[2].target)
  }
})
