import test from 'node:test'
import assert from 'node:assert/strict'
import { googleLogin, googleRedirect } from '../lib/google.ts'

function fixture() {
  const calls = []
  const auth = {
    async signInWithOAuth(request) {
      calls.push(request)
      return { data: { url: 'https://auth.example/authorize' } }
    },
    async exchangeCodeForSession(code) {
      calls.push(code)
      return { data: { session: {} } }
    },
  }
  return { auth, calls }
}

test('Google uses the app callback and exchanges a single code', async () => {
  const { auth, calls } = fixture()
  const result = await googleLogin(auth, async (url, redirect) => {
    assert.equal(url, 'https://auth.example/authorize')
    assert.equal(redirect, 'sweatsmart://login')
    return { type: 'success', url: redirect + '?code=abc' }
  })
  assert.equal(result, '')
  assert.equal(calls[0].provider, 'google')
  assert.equal(calls[0].options.redirectTo, googleRedirect)
  assert.equal(calls[0].options.skipBrowserRedirect, true)
  assert.equal(calls[1], 'abc')
})

test('cancel, denial and invalid callbacks never exchange a code', async () => {
  const { auth, calls } = fixture()
  assert.equal(await googleLogin(auth, async () => ({type:'cancel'})), '')
  for (const suffix of ['.evil?code=x','?error=access_denied&code=x','?code=','?code=x&code=y','#access_token=x']) {
    assert.ok(await googleLogin(auth, async () => ({type:'success',url:googleRedirect + suffix})))
  }
  assert.equal(calls.length, 6)
})

test('exchange errors are safe to show and allow retry', async () => {
  const { auth } = fixture()
  auth.exchangeCodeForSession = async () => { throw new Error('private details') }
  const message = await googleLogin(auth, async () => ({type:'success',url:googleRedirect + '?code=abc'}))
  assert.match(message, /Try again/)
  assert.doesNotMatch(message, /private details/)
})
