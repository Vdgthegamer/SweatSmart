import test from 'node:test'
import assert from 'node:assert/strict'
import { suggest } from '../lib/suggestions.ts'
import { kgPerPound } from '../lib/weight.ts'
const bar = { equipment: 'Barbell', name: 'Squat' }
const set = (reps, feel, weight_kg = 60) => ({ weight_kg, reps, feel })
test('no history, most recent first set, then current set takes priority', () => {
  assert.equal(suggest(bar,'kg',[],[]),null)
  const history = [set(12,3), set(9,1)]
  assert.equal(suggest(bar,'kg',[],history).weightKg,62.5)
  assert.equal(suggest(bar,'kg',[set(10,3)],history).reps,11)
  assert.equal(suggest(bar,'kg',[set(12,4)],[]).reps,12)
})
test('step sizes and reset for easy and moderate sets', () => {
  for (const [exercise, kg, lb] of [[bar,2.5,5],[{equipment:'Machine'},2.5,5],[{equipment:'Dumbbells'},1,2.5],[{name:'Leg curl'},1,2.5]]) {
    for (const [unit,scale,step] of [['kg',1,kg],['lb',kgPerPound,lb]]) {
      const next = suggest(exercise,unit,[set(12,1,60*scale)],[])
      assert.equal(next.weightKg,(60+step)*scale)
      assert.equal(next.reps,8)
    }
  }
  assert.equal(suggest(bar,'kg',[set(13,2,61)],[]).weightKg,62.5)
})
test('too hard or missed minimum, holds when a step would be too big', () => {
  for (const last of [set(12,5),set(7,2)]) assert.equal(suggest(bar,'kg',[last],[]).weightKg,55)
  assert.equal(suggest(bar,'kg',[set(5,5,10)],[]).weightKg,10)
})
test('bodyweight only changes reps', () => {
  for (const [feel,reps] of [[2,13],[5,11]]) {
    const next = suggest({equipment:'Bodyweight'},'lb',[set(12,feel)],[])
    assert.equal(next.weightKg,null)
    assert.equal(next.reps,reps)
  }
})

test('routine suggestions respect the rep target without forcing a missed minimum', () => {
  const bench = { target_reps_min: 6, target_reps_max: 10 }
  assert.equal(suggest(bar, 'kg', [], [set(10, 2)], bench).reps, 10)
  assert.equal(suggest(bar, 'kg', [set(7, 2)], [], bench).reps, 8)
  assert.equal(suggest(bar, 'kg', [set(5, 5)], [], bench), null)
  const raises = { target_reps_min: 12, target_reps_max: 15 }
  assert.equal(suggest(bar, 'kg', [], [set(12, 2)], raises).reps, 13)
  assert.equal(suggest(bar, 'kg', [set(15, 2)], [], raises).reps, 12)
  const body = { equipment: 'Bodyweight' }
  assert.equal(suggest(body, 'lb', [set(10, 2)], [], bench).reps, 10)
  assert.equal(suggest(body, 'lb', [set(6, 5)], [], bench), null)
})
