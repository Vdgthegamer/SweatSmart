import test from 'node:test'
import assert from 'node:assert/strict'
import { recovery, readyGroups } from '../lib/recovery.ts'
import { dayKey } from '../lib/dates.ts'
const time = new Date('2026-02-01T12:00:00')
const h = 3600000
const set = {workout_id:'1',exercise_id:'a',weight_kg:50,reps:10,feel:3,created_at:time.toISOString(),
  workouts:{performed_on:dayKey(time)},exercises:{primary_muscle:'Middle chest',secondary_muscles:['Triceps','Chest']}}
const get = (sets,hours=24,name='Chest')=>recovery(sets,+time+hours*h).find(r=>r.name===name)
test('48h baseline, secondary groups, no double counting, cap and seven day cutoff',()=>{
  const sets = [set,set,set]
  assert.equal(get(sets).percent,50)
  assert.equal(get(sets).volume,1500)
  assert.ok(get(sets,24,'Triceps').percent>50)
  assert.equal(get(sets,48).percent,100)
  assert.equal(get(sets,169).sets,0)
  assert.equal(get(Array(30).fill(set)).ready,+time+96*h)
})
test('harder sets delay recovery, lower relative intensity shortens it, split filters ready muscles',()=>{
  assert.ok(get([{...set,feel:5}]).ready>get([set]).ready)
  const best={...set,weight_kg:100,workouts:{performed_on:'2025-01-01'}}
  assert.ok(get([best,set]).ready<get([set]).ready)
  const exercises=[{primary_muscle:'Chest',movement_type:'push'},{primary_muscle:'Quads',movement_type:'legs'}]
  assert.deepEqual(readyGroups(recovery([set],+time+h),exercises,'Push/Pull/Legs'),[{day:'Legs',names:['Quads']}])
})
