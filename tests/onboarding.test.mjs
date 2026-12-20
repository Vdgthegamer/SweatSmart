import test from 'node:test'
import assert from 'node:assert/strict'
import { setupChange } from '../lib/onboarding.ts'
const base={onboarding_completed:false,onboarding_step:2,units:'lb',sex:'Other',bodyweight_kg:null}
test('bodyweight validates units and preserves exact kg on back and next',()=>{
  assert.ok(setupChange(base,'20','next').error)
  assert.ok(setupChange(base,'700','next').error)
  const saved=setupChange(base,'150','next').profile
  assert.equal(saved.bodyweight_kg,150*0.45359237)
  assert.equal(saved.onboarding_step,3)
  const prior=setupChange(saved,null,'back').profile
  assert.deepEqual(setupChange(prior,null,'next').profile,saved)
})
test('skip bypasses validation, completion follows reminder explanation',()=>{
  assert.ok(setupChange(base,null,'skip').profile.onboarding_completed)
  assert.ok(setupChange({...base,onboarding_step:4},null,'next').error)
  const end=setupChange({...base,onboarding_step:5},null,'next').profile
  assert.equal(end.onboarding_completed,false)
  assert.equal(setupChange(end,null,'next').profile.onboarding_completed,true)
})
