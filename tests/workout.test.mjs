import test from 'node:test'
import assert from 'node:assert/strict'
import { firstSet, workoutPayload } from '../lib/workout.ts'

const pushup = { id: 'a', equipment: 'Bodyweight', name: 'Push-up' }
const press = { id: 'b', equipment: 'Barbell', name: 'Bench press' }
const entry = { weight: '100', reps: '8', feel: 4 }
const session = { id: 'draft', unit: 'lb', date: '2026-01-01', type: 'Push' }

test('save includes each exercise and set in kg with the selected date and stable ID', () => {
  const draft = { ...session, blocks: [
    { exercise: pushup, sets: [{ ...firstSet(pushup), reps: '10' }] },
    { exercise: press, sets: [entry, { ...entry, weight: '10,5' }] },
  ] }
  const { payload } = workoutPayload(draft)
  assert.deepEqual(payload, {
    p_id: 'draft', p_day: session.date, p_type: 'Push', p_sets: [
      { exercise_id: 'a', weight_kg: 0, reps: 10, feel: 3 },
      { exercise_id: 'b', weight_kg: 45.359237, reps: 8, feel: 4 },
      { exercise_id: 'b', weight_kg: 10.5 * 0.45359237, reps: 8, feel: 4 },
    ],
  })
  assert.deepEqual(workoutPayload(draft).payload, payload)
})

test('empty workouts and invalid fields prevent saving even with other valid sets', () => {
  assert.ok(workoutPayload({ ...session, blocks: [] }).error)
  for (const change of [{ weight: '' }, { weight: '-1' }, { weight: '1e3' }, { reps: '1.5' },
    { reps: '0' }, { reps: '' }, { feel: 6 }, { feel: 0 }]) {
    const blocks = [{ exercise: press, sets: [entry, { ...entry, ...change }] }]
    assert.match(workoutPayload({ ...session, blocks }).error, /Bench press, set 2/)
  }
})

test('lifting weights do not use the bodyweight limits', () => {
  const blocks = [{ exercise: press, sets: ['2.5', '310'].map(weight => ({ ...entry, weight })) }]
  assert.deepEqual(workoutPayload({ ...session, unit: 'kg', blocks }).payload.p_sets.map(s => s.weight_kg), [2.5, 310])
})
