import test from 'node:test'
import assert from 'node:assert/strict'
import { weeklyRecap, weekBounds } from '../lib/recap.ts'

test('Sunday recap covers the completed week, counting sessions separately from days',()=>{
  const today = '2026-01-04'
  assert.deepEqual(weekBounds(today,-1),{start:'2025-12-28',end:'2026-01-03'})
  const workouts = ['2025-12-27','2025-12-28','2025-12-28',today].map((performed_on,i)=>({
    performed_on,id:String(i),activities:i===2 ? [{name:'Row',minutes:15,notes:'private'}] : []
  }))
  const lifts = workouts.slice(0,2).map((w,i)=>({workout_id:w.id,workouts:w,exercise_id:'a',exercises:{
    name:'Press',primary_muscle:'Chest',secondary_muscles:[]},weight_kg:70+i,reps:5,created_at:w.performed_on}))
  const data={workouts,lifts,unit:'kg',goal:2}
  const recap=weeklyRecap(data,today,-1)
  assert.equal(recap.card.endDate,'2026-01-03')
  assert.equal(recap.count,2)
  assert.equal(recap.days.length,1)
  assert.equal(recap.card.minutes,15)
  assert.equal(recap.card.records.length,2)
  assert.doesNotMatch(JSON.stringify(recap.card),/private/)
  assert.equal(weeklyRecap(data,today,-3),null)
})

test('a cardio week has shareable totals without invented records or a future date',()=>{
  const workouts=['2026-04-21','2026-04-24'].map((performed_on,i)=>({
    performed_on,id:String(i),activities:[{name:'Cycling',minutes:25,notes:'private route'}],
  }))
  const recap=weeklyRecap({workouts,lifts:[],goal:3,unit:'kg'},'2026-04-22',0)
  assert.equal(recap.card.endDate,'2026-04-22')
  assert.equal(recap.card.title,'Weekly recap')
  assert.deepEqual(recap.card.stats.map(s=>s.value),[1,1,25,0])
  assert.deepEqual(recap.card.groups,[])
  assert.doesNotMatch(JSON.stringify(recap.card),/private route/)
})
