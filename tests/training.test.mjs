import test from 'node:test'
import assert from 'node:assert/strict'
import { distribution, recordGroups, records } from '../lib/training.ts'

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
  assert.deepEqual(records(lifts)[0], { id: 'press', muscle: 'Chest', name: 'Press', weight: 79, reps: 10, max: 80 })
})

test('record groups use primary muscles only, combine aliases and sort by muscle and exercise', () => {
  const lift = (id, name, primary) => ({
    ...press, exercise_id: id, exercises: { ...press.exercises, name, primary_muscle: primary },
  })
  const rows = records([lift('squat', 'Squat', 'Quads'), press, press, lift('fly', 'Fly', 'pecs')])
  const groups = recordGroups(rows, 'All', '')
  assert.deepEqual(groups.map(g => g.title), ['Chest', 'Quads'])
  assert.deepEqual(groups[0].data.map(r => r.id), ['fly', 'press'])
  assert.deepEqual(recordGroups(rows, 'All', ' PECS '), [groups[0]])
  assert.deepEqual(recordGroups(rows, 'Chest', 'prE')[0].data.map(r => r.id), ['press'])
  assert.deepEqual(recordGroups(rows, 'Quads', 'Press'), [])
  assert.deepEqual(recordGroups([], 'All', ''), [])
})
