import test from 'node:test'
import assert from 'node:assert/strict'
import { weekdays, assignment, resolvePlan } from '../lib/schedule.ts'

const push = { day: 'Push', name: 'Push', items: [] }
const personal = { id: 'a', name: 'Push', items: [] }

test('Sunday through Saturday support repeated templates and unassigned days', () => {
  assert.equal(weekdays[0], 'Sunday')
  assert.equal(weekdays[6], 'Saturday')
  for (const day of [0, 6]) {
    const row = assignment(day, push)
    assert.deepEqual(row, {weekday:day, template:'Push', routine_id:null})
    assert.equal(resolvePlan(row, [push], [personal]), push)
  }
  assert.equal(resolvePlan(undefined, [push], [personal]), undefined)
})

test('saved routine assignments track edits by ID without falling back to same-name plans', () => {
  const row = assignment(2, personal)
  assert.deepEqual(row, {weekday:2, routine_id:'a', template:null})
  const renamed = {...personal, name:'Upper'}
  assert.equal(resolvePlan(row, [push], [renamed]), renamed)
  assert.equal(resolvePlan(row, [push], []), undefined)
  assert.throws(() => assignment(2, {name:'Draft',items:[]}))
})
