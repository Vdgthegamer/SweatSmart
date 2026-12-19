import assert from 'node:assert/strict'
import test from 'node:test'
import { highlights, setRecords } from '../lib/highlights.ts'
import { displayWeight } from '../lib/weight.ts'

const date = '2026-09-08'
const earlier = '2026-09-01'
const set = (weight, reps) => ({ weight: String(weight), reps: String(reps), feel: 3 })
const block = (...sets) => ({ exercise: { id: 'press', name: 'Press' }, closed: true, finished: true, sets })
const workout = (...blocks) => ({ id: 'current', type: 'Push', date, unit: 'kg', blocks })
const lift = (weight_kg, reps, exercise_id = 'press', performed_on = earlier) =>
  ({ exercise_id, weight_kg, reps, workouts: { performed_on } })
const empty = { days: [], lifts: [] }
const prior = { days: [earlier], lifts: [lift(50, 8)] }

test('every set of a first workout is a baseline, including stronger follow-up sets', () => {
  const press = block(set(50, 8), set(60, 9), set(75, 12))
  for (const history of [empty, { days: [earlier], lifts: [lift(30, 6, 'row')] },
    { days: ['2026-09-09'], lifts: [lift(20, 2, 'press', '2026-09-09')] }]) {
    assert.deepEqual(setRecords(press, workout(), history), [])
    assert.deepEqual(highlights(workout(press), history, date).records, [])
  }
  assert.deepEqual(setRecords(press, workout(), null), [])
})

test('a separate workout on the same date counts, ties and weaker sets do not', () => {
  const history = { days: [date], lifts: [lift(50, 8, 'press', date)] }
  const wins = setRecords(block(set(50, 8), set(40, 7), set(55, 10)), workout(), history)
  assert.deepEqual(wins.map(r => [r.index, r.metric, r.value]), [
    [2, 'Weight', 55], [2, 'Reps', 10], [2, 'Estimated 1RM', 73.33],
  ])
})

test('beat session best to celebrate again and count only final best per metric in summary', () => {
  const press = block(set(60, 6), set(55, 5), set(65, 5))
  const live = setRecords(press, workout(), prior)
  assert.deepEqual(live.filter(r => r.metric === 'Weight').map(r => r.previous), [50, 60])
  const { records } = highlights(workout(press), prior, date)
  assert.deepEqual(records.map(r => [r.metric, r.previous, r.value]), [['Weight', 50, 65], ['Estimated 1RM', 63.33, 75.83]])
})

test('open inputs and uncommitted edits do not win, corrected sets replace earlier results', () => {
  const editing = { ...block(set(45, 5), set(100, 10)), closed: false, editing: { index: 0, value: set(90, 10) } }
  assert.deepEqual(setRecords(editing, workout(), prior), [])
  assert.equal(setRecords(block(set(80, 8)), workout(), prior).length, 2)
  assert.deepEqual(highlights(workout(block(set(45, 5))), prior, date).records, [])
})

test('independent rep and max records, including unloaded sets and history beyond 100 entries', () => {
  const history = { days: [earlier], lifts: [...Array(100).fill(lift(30, 6)), lift(60, 1), lift(0, 10)] }
  assert.deepEqual(setRecords(block(set(55, 8)), workout(), history).map(r => r.metric), ['Estimated 1RM'])
  assert.deepEqual(setRecords(block(set(0, 11)), workout(), history).map(r => r.metric), ['Reps'])
})

test('pound quick picks do not award a weight PR for the same load', () => {
  for (const kg of [25, 27.5, 42.5, 50]) {
    const history = { days: [earlier], lifts: [lift(kg, 8)] }
    const wins = setRecords(block(set(displayWeight(kg, 'lb'), 8)), { date, unit: 'lb' }, history)
    assert.deepEqual(wins, [])
  }
})

test('first workout can unlock several achievements without awarding a PR', () => {
  const session = workout(block(...Array(8).fill(set(20, 8))),
    ...['row', 'curl'].map(id => ({ ...block(set(10, 10)), exercise: { id, name: id } })))
  const result = highlights(session, empty, date)
  assert.deepEqual(result.records, [])
  assert.deepEqual(result.unlocked.map(b => b.metric), ['workouts', 'sets', 'exercises'])
  assert.deepEqual(highlights(workout(block(set(20, 8))), prior, date).unlocked.map(b => b.metric), ['weeks'])
  assert.deepEqual(prior.days, [earlier])
})
