import assert from 'node:assert/strict'
import test from 'node:test'
import { fromWorkout, validTarget } from '../lib/routines.ts'
import { begin, restore } from '../lib/workoutSession.ts'
import { workoutOptions } from '../lib/workout.ts'

test('routine preserves order, ranges, skipped queue and extra exercise access through recovery', () => {
  const exercises = ['b','a','c'].map(id => ({id,name:id,primary_muscle:'Chest',movement_type:'push',equipment:null}))
  const routine = fromWorkout({type:'Custom',blocks:exercises.slice(0,2).map(exercise => ({ exercise, sets:[{reps:'12'},{reps:'8'}] }))})
  assert.deepEqual(routine.items.map(t=>t.exercise_id),['b','a'])
  const target = routine.items[0]
  assert.deepEqual(target,{exercise_id:'b',target_sets:2,target_reps_min:8,target_reps_max:12})
  assert.ok(!validTarget({...target,target_reps_min:15}))
  const draft = begin({type:routine.name,exercises,unit:'kg',restSeconds:90,date:'2026-10-01',plan:routine.items.slice(1)},'id')
  const saved = restore(JSON.stringify(draft),0)
  assert.deepEqual(saved,draft)
  assert.deepEqual(workoutOptions(saved).remaining,exercises)
})
