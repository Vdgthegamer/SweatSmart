import test from 'node:test'
import assert from 'node:assert/strict'
import { defaults, preferences, weekly, workoutDays } from '../lib/reminders.ts'
const workouts=['2026-01-02','2026-01-03','2026-01-04','2026-01-04'].map((performed_on,id)=>({id:String(id),performed_on}))
const lifts=workouts.map(({id})=>({workout_id:id,exercise_id:'a',exercises:{name:'Bench'},weight_kg:20+Number(id),reps:10}))
const data={goal:2,workouts,lifts,unit:'kg'}
const now=new Date('2026-01-04T09:00:00')
test('disabled means no alerts, validates preferences and maps Sunday to 1',()=>{
  assert.deepEqual(weekly(defaults,data,now),[])
  assert.deepEqual(workoutDays(defaults),[])
  assert.throws(()=>preferences({days:[7]}))
  assert.deepEqual(workoutDays(preferences({workout:true,days:[0],workoutTime:123})),[{weekday:1,hour:2,minute:3}])
})
test('Sunday summarizes previous week, counts distinct training days for goal and skips elapsed times',()=>{
  const p={...defaults,summary:true,goal:true}
  const result=weekly(p,data,now)
  assert.match(result[0].body,/1 of 2/)
  assert.equal(result[1].body,'2 workouts · 410 kg volume · 2 PRs')
  assert.equal(result[1].date.getDay(),0)
  assert.equal(weekly(p,{...data,goal:1},now)[0].id,result[1].id)
  assert.ok(weekly(p,data,new Date('2026-01-04T11:00:00')).every(r=> +r.date > +now+3600000))
  assert.ok(!weekly(p,{...data,goal:null},now).some(r=>r.id.startsWith('goal')))
})
