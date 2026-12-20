import test from 'node:test'
import assert from 'node:assert/strict'
import { sessions } from '../lib/progression.ts'
test('session charts keep same-day workouts separate and use inclusive dates and kg', () => {
  const lift = { exercise_id:'a', workout_id:'one', weight_kg:30,reps:10,workouts:{performed_on:'2026-04-01'},created_at:'2026-04-01' }
  const rows = sessions([lift,{...lift,exercise_id:'b'},{...lift,weight_kg:35,reps:2},
    {...lift,workout_id:'two'},{...lift,workouts:{performed_on:'2026-03-31'}}],'a','2026-04-01','2026-04-01')
  assert.equal(rows.length,2)
  assert.deepEqual(rows.map(r=>[r.weight,r.reps,r.volume,r.max]),[[35,10,370,40],[30,10,300,40]])
})
