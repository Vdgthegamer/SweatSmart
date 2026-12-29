import test from 'node:test'
import assert from 'node:assert/strict'
import { suggest } from '../lib/suggestions.ts'
import { equipmentKind, loadStep, moveLoad } from '../lib/loadSteps.ts'
import { kgPerPound } from '../lib/weight.ts'
const bar = { equipment: 'Barbell', name: 'Squat' }
const db = { equipment: 'Dumbbells', name: 'Curl' }
const set = (reps, feel, weight_kg = 60, workout_id = 'a') => ({ weight_kg, reps, feel, workout_id })
const twice = row => [row, { ...row, workout_id: 'b' }]

test('only bars get the calculator, even when the exercise name contains barbell', () => {
  for (const equipment of ['Barbell','EZ-bar','Trap bar','EZ Curl Bar']) {
    assert.equal(equipmentKind({ equipment }), 'bar')
  }
  for (const equipment of ['Dumbbell','Dumbbells','Cable','Bodyweight','Machine','Smith machine','Weight plate',null]) {
    assert.notEqual(equipmentKind({ equipment, name: 'Barbell press' }), 'bar')
  }
})

test('dumbbell defaults stay on the 2.5 kg rack, including singular and custom exercises', () => {
  for (const equipment of ['Dumbbell', 'Dumbbells', 'dumbells', 'Other', null]) {
    const exercise = { equipment, name: 'Dumbbell curl' }
    assert.equal(loadStep(exercise,'kg',[set(8,2,5),set(9,2,6),set(10,2,7)]),2.5)
    for (const load of [5,7.5,10,12.5,15,20]) {
      const next = suggest(exercise,'kg',[],twice(set(12,2,load)))
      assert.equal(next.weightKg,load+2.5)
      assert.equal(next.reps,8)
    }
  }
  assert.equal(suggest(db,'kg',[set(10,3,6)],[]).weightKg,5)
  assert.equal(suggest(db,'kg',[set(10,3,1)],[]),null)
  assert.equal(suggest(db,'kg',[],twice(set(12,2,5)),undefined,1).weightKg,6)
})

test('step sizes in both units and inferred machine increments', () => {
  for (const [exercise, kg, lb] of [[bar,2.5,5],[{equipment:'Machine'},2.5,5],[db,2.5,5],[{name:'Leg curl'},1,2.5]]) {
    for (const [unit,scale,step] of [['kg',1,kg],['lb',kgPerPound,lb]]) {
      const next = suggest(exercise,unit,[],twice(set(12,1,60*scale)))
      assert.equal(next.weightKg,(60+step)*scale)
      assert.equal(next.reps,8)
    }
  }
  const rows = [15,20,25].map(load=>set(10,2,load))
  assert.equal(loadStep({equipment:'Machine'},'kg',rows),5)
  assert.equal(loadStep({equipment:'Machine'},'kg',rows,1),1)
  assert.equal(loadStep(db,'kg',rows,0),2.5)
})

test('ruler and buttons snap in the chosen direction without rewriting manual entries', () => {
  assert.equal(moveLoad(6,0,2.5),6)
  assert.equal(moveLoad(6,1,2.5),7.5)
  assert.equal(moveLoad(6,-1,2.5),5)
  assert.equal(moveLoad(2.5,-3,2.5),0)
  assert.equal(moveLoad(10,3,1.25),13.75)
})

test('no baseline means no recommendation. Multiple sets in one workout do not unlock a jump', () => {
  assert.equal(suggest(bar,'kg',[],[]),null)
  const last = set(12,2)
  assert.equal(suggest(bar,'kg',[],[last,last]).weightKg,60)
  assert.equal(suggest(bar,'kg',[last],twice(last)).weightKg,60)
  assert.equal(suggest(bar,'kg',[],twice(last)).weightKg,62.5)
  assert.equal(suggest(bar,'kg',[],[last,set(8,2),...twice(last)]).weightKg,60)
  assert.equal(suggest(bar,'kg',[],[...twice(last),set(9,4,60,'c')]).weightKg,60)
  assert.equal(suggest(bar,'kg',[],[...twice(last),set(12,2,60,'c'),set(8,4,60,'d')]).weightKg,62.5)
})

test('hard sets, missed targets and fatigue never increase the load or reps', () => {
  const hard = suggest(db,'kg',[set(10,4,12.5)],[])
  assert.deepEqual([hard.weightKg,hard.reps],[12.5,10])
  const tooHard = suggest(db,'kg',[set(5,5,10)],[])
  assert.deepEqual([tooHard.weightKg,tooHard.reps],[7.5,5])
  assert.equal(suggest(db,'kg',[set(5,5,2.5)],[]).reps,4)
  assert.equal(suggest(bar,'kg',[set(12,2),set(10,3)],[]).reps,9)
  assert.equal(suggest(bar,'kg',[set(7,2)],[]).reps,7)
})

test('bodyweight only changes reps and respects routine bounds', () => {
  const body = { equipment:'Bodyweight' }
  const next = suggest(body,'lb',[],twice(set(12,2,0)))
  assert.equal(next.weightKg,null)
  assert.equal(next.reps,13)
  assert.equal(suggest(body,'lb',[set(12,5,0)],[]).reps,11)
  const bench = { target_reps_min: 6, target_reps_max: 10 }
  assert.equal(suggest(body, 'lb', [], twice(set(10, 2, 0)), bench).reps, 10)
  assert.equal(suggest(body, 'lb', [set(6, 5, 0)], [], bench), null)
})

test('routine progression uses the actual rep ceiling and never forces a missed minimum', () => {
  const bench = { target_reps_min: 6, target_reps_max: 10 }
  assert.equal(suggest(bar,'kg',[],twice(set(10,2)),bench).reps,6)
  assert.equal(suggest(bar,'kg',[],twice(set(7,2)),bench).reps,8)
  assert.equal(suggest(bar,'kg',[set(5,5)],[],bench),null)
  const raises = { target_reps_min: 12, target_reps_max: 15 }
  assert.equal(suggest(bar,'kg',[],twice(set(12,2)),raises).reps,13)
  assert.equal(suggest(bar,'kg',[],twice(set(15,2)),raises).reps,12)
})
