import test from 'node:test'
import assert from 'node:assert/strict'
import { restore } from '../lib/workoutSession.ts'
import { privateNotes } from '../lib/workout.ts'
import { savedCard } from '../lib/shareCard.ts'
test('notes recover with a draft and never appear in share data',()=>{
  const exercise = {id:'e',name:'Fly',primary_muscle:'Chest',equipment:null,movement_type:'push'}
  const draft = {id:'x',date:'2026-01-01',type:'Push',unit:'kg',restSeconds:90,restUntil:null,exercises:[exercise],
    note:' private session ',blocks:[{note:'private lift',exercise,sets:[{weight:'10',reps:'8',feel:3}]}]}
  const restored = restore(JSON.stringify(draft),0)
  assert.deepEqual(privateNotes(restored),{p_note:'private session',p_notes:{e:'private lift'}})
  assert.doesNotMatch(JSON.stringify(savedCard(restored,[])),/private/)
  assert.equal(restore(JSON.stringify({...draft,note:5}),0),null)
})
