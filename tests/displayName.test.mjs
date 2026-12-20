import assert from 'node:assert/strict'
import test from 'node:test'
import { cleanName, homeGreeting } from '../lib/displayName.ts'

test('Home greets the user by their chosen name at each time of day', () => {
  assert.equal(homeGreeting(11, 'Mia'), 'Good morning, Mia!')
  assert.equal(homeGreeting(12, '李明'), 'Good afternoon, 李明!')
  assert.equal(homeGreeting(18, ' Ana-María '), 'Good evening, Ana-María!')
})

test('blank and unset names leave the original greeting intact', () => {
  for (const name of [null, undefined, '', '  \t ']) {
    assert.equal(cleanName(name), null)
    assert.equal(homeGreeting(8, name), 'Good morning!')
  }
})
