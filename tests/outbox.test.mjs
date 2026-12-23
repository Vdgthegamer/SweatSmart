import test from 'node:test'
import assert from 'node:assert/strict'
import { createOutbox, queueKey, sessionRequest, uploadResult } from '../lib/outbox.ts'
import { workoutPayload } from '../lib/workout.ts'

function storage() {
  const map=new Map()
  return {getItem:async k=>map.get(k)??null,setItem:async(k,v)=>map.set(k,v),removeItem:async k=>map.delete(k)}
}
const draft={id:'workout',unit:'lb',date:'2026-01-02',type:'Push',beganAt:2000,note:'ready',
  blocks:[{exercise:{id:'bench'},sets:[{reps:'5',weight:'100',feel:2}],note:'pause'}]}
const job=sessionRequest('a',draft,workoutPayload(draft).payload,new Date(65000))

test('offline requests retain kg, elapsed seconds, notes and original session ID after restart',async()=>{
  const store=storage()
  await createOutbox(store).add(job)
  const box=createOutbox(store)
  assert.deepEqual(await box.list('b'),[])
  const [restored]=await box.list('a')
  assert.deepEqual(restored,job)
  assert.equal(restored.seconds,63)
  assert.equal(restored.p_notes.bench,'pause')
  assert.equal(restored.p_id,draft.id)
  assert.ok(Math.abs(restored.p_sets[0].weight_kg-45.359237)<.00001)
})
test('a concurrent finish survives acknowledgement, a duplicate ID cannot replace an entry',async()=>{
  const box=createOutbox(storage())
  await box.add(job)
  await assert.rejects(box.add(job))
  await Promise.all([box.add({...job,p_id:'second'}),box.remove('a','workout')])
  assert.deepEqual((await box.list('a')).map(r=>r.p_id),['second'])
  await box.clear('a')
  assert.deepEqual(await box.list('a'),[])
})
test('storage failure and corrupt or foreign data cannot produce a successful save',async()=>{
  const store=storage()
  const box=createOutbox(store)
  await store.setItem(queueKey('b'),JSON.stringify([job]))
  await assert.rejects(box.list('b'))
  await store.setItem(queueKey('b'),'{')
  await assert.rejects(box.add({...job,p_owner:'b'}))
  store.setItem=async()=>{throw Error('full')}
  await assert.rejects(box.add(job))
})
test('only confirmed acknowledgements count, explicit errors stay distinct from network failures',()=>{
  assert.equal(uploadResult('a',200,undefined,'a'),'saved')
  assert.equal(uploadResult('a',200,undefined,'b'),'rejected')
  assert.equal(uploadResult('a',0),'offline')
  assert.equal(uploadResult('a',503),'offline')
  assert.equal(uploadResult('a',409,'PT409'),'conflict')
  assert.equal(uploadResult('a',404,'PGRST202'),'migration')
  assert.equal(uploadResult('a',403,'42501'),'rejected')
})
