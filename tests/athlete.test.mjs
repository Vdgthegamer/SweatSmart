import test from 'node:test'
import assert from 'node:assert/strict'
import { athleteChanges, avatarLimit } from '../lib/athlete.ts'

test('profile edits normalize usernames and cm and leave unrelated fields untouched', () => {
  assert.deepEqual(athleteChanges({username:' Ab_C ', height_cm:'175,5', bio:'  Hey '}).changes,
    {username:'ab_c', height_cm:175.5, bio:'Hey'})
  assert.deepEqual(athleteChanges({avatar:null, username:' ', favourite_exercise:'',height_cm:''}).changes,
    {avatar:null, username:null, favourite_exercise:null,height_cm:null})
})
test('invalid profiles are stopped before submitting', () => {
  for (const username of ['me','a b','@joe','x'.repeat(25)]) assert.ok(athleteChanges({username}).error)
  for (const height_cm of ['NaN','2e2','0','-1','300.1','140.22']) assert.ok(athleteChanges({height_cm}).error)
  assert.ok(athleteChanges({avatar:'/9j/'+'a'.repeat(avatarLimit)}).error)
  assert.ok(athleteChanges({avatar:'https://example.com/pic'}).error)
})
