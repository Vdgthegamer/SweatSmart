import assert from 'node:assert/strict'
import test from 'node:test'
import { deleteAccount } from '../lib/account.ts'

test('only exact confirmation deletes, followed by signout and cleanup', async () => {
  const calls = []
  const actions = {
    remove:async value => calls.push(value), signOut:async () => calls.push('out'), clear:async () => calls.push('clear'),
  }
  for (const text of ['','delete','DELETE ','Delete']) await assert.rejects(deleteAccount(text,actions))
  assert.deepEqual(calls,[])
  await deleteAccount('DELETE',actions)
  assert.deepEqual(calls,['DELETE','out','clear'])
})
test('failed deletion keeps local data, failed signout still attempts cleanup',async () => {
  let cleared = 0
  const fail = async () => { throw new Error('failed') }
  const actions = { remove:fail, signOut:fail, clear:async () => { cleared++ } }
  await assert.rejects(deleteAccount('DELETE',actions))
  assert.equal(cleared,0)
  await assert.rejects(deleteAccount('DELETE',{...actions,remove:async () => {}}))
  assert.equal(cleared,1)
})
