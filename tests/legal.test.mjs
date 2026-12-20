import test from 'node:test'
import assert from 'node:assert/strict'
import { legal, recoveryNotice, suggestionNotice } from '../lib/legal.ts'
test('both placeholder pages identify remaining work and training notices state the limitation',()=>{
  for (const page of Object.values(legal)) {
    assert.ok(page.sections.some(([title])=>title.includes('TODO')))
  }
  for (const notice of [recoveryNotice,suggestionNotice]) assert.match(notice,/not medical advice/i)
})
