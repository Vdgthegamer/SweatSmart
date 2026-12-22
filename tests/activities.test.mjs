import assert from 'node:assert/strict'
import test from 'node:test'
import { cardioStats, validActivity } from '../lib/activities.ts'
import { workoutOptions, workoutPayload } from '../lib/workout.ts'
import { begin, restore } from '../lib/workoutSession.ts'
import { timeline } from '../lib/history.ts'

const a = {name:'Running', minutes:20, km:4, intensity:'Easy', kcal:null, notes:''}
test('activities validate duration, metrics and notes', () => {
  assert.ok(validActivity(a))
  for (const patch of [{minutes:0},{minutes:1.2},{km:-1},{km:NaN},{kcal:-1},{notes:'a'.repeat(501)},{name:'Yoga'}])
    assert.equal(validActivity({...a,...patch}),false)
})
test('cardio sessions count once with distance-weighted pace and inclusive dates', () => {
  const rows = [
    {performed_on:'2026-01-02', activities:[a,{...a,km:null},{...a,name:'Yoga',km:null}]},
    {performed_on:'2026-01-03', activities:[{...a,km:1,minutes:10,name:'Walking'}]},
    {performed_on:'2026-01-04', activities:[a]},
  ]
  const stats = cardioStats(rows,'2026-01-02','2026-01-03')
  assert.equal(stats.sessions,2)
  assert.equal(stats.pace,'6:00')
  assert.deepEqual(stats.daily,[['2026-01-02',40],['2026-01-03',10]])
  assert.equal(cardioStats(rows,'2026-01-02','2026-01-03','Running').km,4)
  assert.equal(cardioStats(rows,'2026-01-03','2026-01-01').sessions,0)
})
test('cardio-only draft survives restart and creates no sets or PRs', () => {
  const draft = begin({type:'Other',unit:'kg',date:'2026-01-01',restSeconds:90,exercises:[]},'id')
  draft.activities=[a]
  const restored = restore(JSON.stringify(draft), Date.now())
  assert.deepEqual(restored.activities,[a])
  assert.ok(workoutOptions(restored).canFinish)
  assert.deepEqual(workoutPayload(restored).payload.p_sets,[])
  assert.deepEqual(timeline([{id:'id',activities:[a]}],[],'kg')[0].blocks,[])
})
