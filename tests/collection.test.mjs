import test from 'node:test'
import assert from 'node:assert/strict'
import { collection } from '../lib/collection.ts'
import { badgeKey } from '../lib/achievements.ts'
import { begin, restore } from '../lib/workoutSession.ts'

const build = (workouts, lifts = [], goals = [], extra = {}) => collection({
  workouts, days: workouts.map(w => w.performed_on), lifts, unit:'kg', goal:1, ...extra,
}, '2026-12-31', goals)
const session = (performed_on, i) => ({ id:String(i), performed_on, day_type:'Lower' })
const lift = (w, exercise_id, weight_kg, reps) => ({
  workout_id:w.id, workouts:w, exercise_id, exercises:{name:exercise_id}, weight_kg, reps, created_at:w.performed_on,
})
const find = (badges, metric) => badges.find(b => b.metric === metric)
test('all milestones are separate, secrets start locked and Collector is reachable', () => {
  const badges = build([])
  assert.equal(badges.length,54)
  assert.equal(new Set(badges.map(badgeKey)).size,54)
  assert.equal(badges.filter(b => b.secret).length,6)
  assert.ok(!badges.some(b => b.earned))
  const workouts = Array.from({length:240}, (_,i) => {
    const date = new Date(Date.UTC(2021,0,1+i*7))
    return {...session(date.toISOString().slice(0,10),i),scheduled_days:[5],finish_minute:i%2?410:1310}
  })
  const lifts = workouts.flatMap((w,i) => [lift(w,'press',50+i,10+i),lift(w,'row',20+i,10+i),lift(w,'id'+i,20,10)])
  const all = build(workouts,lifts,workouts.slice(0,50).map(w=>w.performed_on),{birthday:'1999-01-01'})
  assert.ok(find(all,'collector').earned)
  assert.ok(all.filter(b=>!b.secret).every(b=>b.earned))
})
test('first workout is a PR baseline and winning metrics count only once per exercise per session', () => {
  const [a,b] = ['2026-01-01','2026-02-01'].map(session)
  const baseline = [lift(a,'x',50,10),lift(a,'x',55,10),lift(a,'y',30,8)]
  assert.equal(find(build([a],baseline),'records').progress,0)
  const badges = build([a,b],[...baseline,lift(b,'x',60,11),lift(b,'x',65,12),lift(b,'y',40,10)],[],{birthday:'2000-02-01'})
  assert.equal(find(badges,'giant').earned,a.performed_on)
  for (const metric of ['birthday','odds','comeback','records']) assert.equal(find(badges,metric).earned,b.performed_on)
  assert.equal(find(badges,'newYear').earned,a.performed_on)
  assert.equal(badges.find(b=>b.metric==='records' && b.target===25).progress,6)
})
test('local time cutoffs, weekly goals and schedules ignore duplicate days and missing timestamps', () => {
  const days = ['2026-01-04','2026-01-04','2026-01-05','2026-01-11','2026-01-12']
  const rows = days.map((day,i)=>({...session(day,i),scheduled_days:[0,1],finish_minute:[479,480,1200,1201,null][i]}))
  const badges = build(rows,[],[],{goal:2})
  assert.equal(find(badges,'sun').progress,1)
  assert.equal(find(badges,'owl').progress,1)
  assert.equal(find(badges,'phoenix').progress,2)
  assert.equal(find(badges,'schedule').progress,4)
  assert.equal(find(badges,'perfect').earned,days[2])
  assert.equal(find(build(rows.slice(0,2)),'perfect').earned,null)
})
test('routine identity survives draft restoration', () => {
  for (const source of [{template:'Push'},{routineId:'custom'}]) {
    const d = begin({...source,type:'Push',date:'2026-01-05',unit:'kg',restSeconds:90,exercises:[]},'x')
    assert.deepEqual(restore(JSON.stringify(d),Date.now()),d)
  }
})

test('custom lower body workouts qualify by exercise movement', () => {
  const workouts = Array.from({length:10}, (_,i) => ({...session('2026-03-01',i),day_type:'Custom'}))
  const lifts = workouts.map(w => ({...lift(w,'squat',20,10), exercises:{name:'Squat',movement_type:'legs'}}))
  assert.ok(find(build(workouts,lifts),'legs').earned)
  assert.ok(!find(build(workouts,[...lifts,lift(workouts[0],'press',10,10)]),'legs').earned)
})
