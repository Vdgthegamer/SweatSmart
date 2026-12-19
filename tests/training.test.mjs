import test from 'node:test'
import assert from 'node:assert/strict'
import { distribution, streaks, records } from '../lib/training.ts'

const press = {
  exercise_id: 'press', weight_kg: 60, reps: 10,
  workouts: { performed_on: '2026-03-05' },
  exercises: { name: 'Press', primary_muscle: 'Chest', secondary_muscles: ['Pecs', 'triceps'] },
}

test('counts a muscle once per set, maps aliases and includes range endpoints', () => {
  const second = {
    ...press, workouts: { performed_on: '2026-03-07' },
    exercises: { ...press.exercises, secondary_muscles: ['rear_delts', 'unlisted'] },
  }
  const result = distribution([press, second, { ...press, workouts: { performed_on: '2026-03-08' } }],
    '2026-03-05', '2026-03-07')
  assert.equal(result.peak, 2)
  assert.equal(result.sets, 2)
  assert.deepEqual(Object.fromEntries(result.counts), { Chest: 2, Triceps: 1, Shoulders: 1, unlisted: 1 })
  assert.equal(distribution([], '2026-01-01', '2026-02-01').peak, 0)
})

test('records keep independent bests and use actual weight for singles', () => {
  const lifts = [press, { ...press, reps: 1, weight_kg: 79 }, { ...press, exercise_id: 'other' }]
  assert.equal(records(lifts).length, 2)
  assert.deepEqual(records(lifts)[0], { name: 'Press', weight: 79, reps: 10, max: 80 })
})

test('streaks ignore duplicate days and future dates and allow today to be incomplete', () => {
  const days = ['2026-01-01', '2025-12-31', '2026-01-01', '2026-01-05']
  assert.deepEqual(streaks(days, '2026-01-02'), { current: 2, best: 2 })
  assert.deepEqual(streaks(days, '2026-01-03'), { current: 0, best: 2 })
  assert.deepEqual(streaks([], '2026-01-02'), { current: 0, best: 0 })
})
