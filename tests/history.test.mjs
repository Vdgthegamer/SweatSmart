import assert from 'node:assert/strict'
import test from 'node:test'
import { duration, timeline, repeatPlan } from '../lib/history.ts'
test('same-day baseline, PRs recomputed after deletion, repeat uses only targets',()=>{
  const workouts=['a','b'].map(id=>({id,performed_on:'2026-01-01'}))
  const lifts=[10,20,30].map((weight_kg,i)=>({weight_kg,reps:10,exercise_id:'e',exercises:{name:'curl'},
    created_at:'2026-01-01T12:0'+i,workout_id:i===2?'b':'a'}))
  const [a,b]=timeline(workouts,lifts,'kg')
  assert.equal(a.blocks[0].wins.length,0)
  assert.equal(b.blocks[0].wins.length,2)
  assert.equal(timeline([workouts[1]],lifts,'kg')[0].blocks[0].wins.length,0)
  assert.deepEqual(repeatPlan(a),[{exercise_id:'e',target_sets:2,target_reps_min:10,target_reps_max:10}])
  assert.equal(duration(undefined,9000),null)
  assert.equal(duration(500,9000),8)
})
