import test from 'node:test'
import assert from 'node:assert/strict'
import { customName } from '../lib/learn.ts'
import { matchesDay } from '../lib/workout.ts'
test('custom exercise names are normalized and use the regular split rules',()=>{
  assert.ok(customName(' BENCH-press ',[{name:'Bench press'}]).error)
  assert.ok(customName('  ',[]).error)
  assert.ok(customName('x'.repeat(81),[]).error)
  const exercise={...customName('  Pin   press   ',[]),movement_type:'push',primary_muscle:'Chest'}
  assert.equal(exercise.name,'Pin press')
  assert.equal(matchesDay(exercise,'Push'),true)
  assert.equal(matchesDay(exercise,'Pull'),false)
  assert.equal(matchesDay(exercise,'Chest'),true)
})
