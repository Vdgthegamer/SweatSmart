import test from 'node:test'
import assert from 'node:assert/strict'
import { plates, platePlan } from '../lib/plates.ts'
test('balanced exact plate pairs with different bars and missing denominations',()=>{
  assert.deepEqual(platePlan('102,5','20',plates.kg).side,[[25,1],[15,1],[1.25,1]])
  assert.deepEqual(platePlan('225','45',plates.lb).side,[[45,2]])
  assert.deepEqual(platePlan('185','45',[45,35]).side,[[35,2]])
  assert.deepEqual(platePlan('15','15',[]).side,[])
})
test('unreachable loads are never rounded up or silently applied',()=>{
  assert.deepEqual(platePlan('49','20',plates.kg),{total:47.5,exact:false,side:[[10,1],[2.5,1],[1.25,1]]})
  for(const w of ['','0','10','1e4','99999999999','-40']) assert.ok(platePlan(w,'20',plates.kg).error)
})
