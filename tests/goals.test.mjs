import test from 'node:test'
import assert from 'node:assert/strict'
import { goalProgress } from '../lib/goals.ts'
test('gain, loss, strength, missing measurements and capped progress',()=>{
  for (const [start_kg,target_kg,current_kg,pct] of [[70,80,75,50],[80,70,75,50],[0,100,120,100],[80,70,90,0],[80,70,null,0],[80,80,80,100]]) {
    assert.equal(goalProgress({ start_kg,target_kg,current_kg }),pct)
  }
})
