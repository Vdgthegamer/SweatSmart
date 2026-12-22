import assert from 'node:assert/strict'
import test from 'node:test'
import {
  adjustRest, begin, clock, remainingSeconds, restFraction, restore, updateBlocks, workoutStorage,
} from '../lib/workoutSession.ts'
import { workoutOptions, workoutPayload } from '../lib/workout.ts'

const exercise = { id: 'bench', name: 'Bench press', primary_muscle: 'Chest', equipment: 'Barbell', movement_type: 'push' }
const second = { ...exercise, id: 'incline', name: 'Incline press' }
const start = Date.parse('2026-01-01T23:59:59Z')
const setup = { exercises: [exercise, second], unit: 'lb', type: 'Push', date: '2025-12-20', restSeconds: 90 }
const draft = begin(setup, 'session')
const set = { weight: '55', reps: '8', feel: 4 }
const block = { exercise, sets: [set], closed: true, finished: true }

test('reopening preserves completed exercises, partial inputs and in-flight edits', () => {
  const active = {
    exercise: second, sets: [set, { weight: '7.', reps: '', feel: 2 }],
    editing: { index: 0, value: { weight: '', reps: '11', feel: 5 } },
  }
  const current = updateBlocks(draft, [block, active], false, start + 5000)
  const recovered = restore(JSON.stringify(current), start + 10000)
  assert.deepEqual(recovered, current)
  assert.deepEqual(workoutOptions(recovered).active, active)
  assert.equal(recovered.restUntil, null)
})

test('restored finished workouts keep the original id and save payload for retries', () => {
  const finished = updateBlocks(draft, [block], true, start)
  const recovered = restore(JSON.stringify(finished), start + 5000)
  assert.ok(workoutOptions(recovered).canFinish)
  assert.deepEqual(workoutPayload(recovered), workoutPayload(finished))
  assert.equal(workoutPayload(recovered).payload.p_id, 'session')
})

test('empty and malformed storage do not produce an unusable workout', () => {
  for (const raw of [null, '{', 'null', '{}', JSON.stringify({ ...draft, blocks: [{ ...block, sets: [] }] }),
    JSON.stringify({ ...draft, restSeconds: -1 }), JSON.stringify({ ...draft, restUntil: 'yesterday' })]) {
    assert.equal(restore(raw, start), null)
  }
})

test('rapid changes and cleanup stay ordered and separate between accounts', async () => {
  const values = new Map()
  const store = workoutStorage({
    async getItem(key) { return values.get(key) ?? null },
    async setItem(key, value) {
      await new Promise(resolve => setTimeout(resolve, 2))
      values.set(key, value)
    },
    async removeItem(key) { values.delete(key) },
  })
  const logged = updateBlocks(draft, [block], true, start)
  await Promise.all([store.write('a', draft), store.write('a', logged), store.write('b', draft)])
  assert.deepEqual(restore(await store.load('a'), start), logged)
  await Promise.all([store.write('a', logged), store.write('a', null)])
  assert.equal(await store.load('a'), null)
  assert.deepEqual(restore(await store.load('b'), start), draft)
})

test('a failed write does not prevent cleanup or retry', async () => {
  let cleared = false
  const store = workoutStorage({
    async setItem() { throw new Error('disk full') },
    async removeItem() { cleared = true },
  })
  await assert.rejects(store.write('a', draft), /disk full/)
  await store.write('a', null)
  assert.ok(cleared)
})

test('older drafts keep active rest across midnight and drop the workout start time', () => {
  const old = { ...draft, startedAt: start, restUntil: start + 90000 }
  const restored = restore(JSON.stringify(old), start + 30000)
  assert.equal('startedAt' in restored, false)
  assert.equal(clock(remainingSeconds(restored.restUntil, start + 30000)), '01:00')
  assert.equal(clock(remainingSeconds(restored.restUntil, start + 90000)), '00:00')
})

test('only newly completed sets start rest, using the configured duration', () => {
  const custom = begin({ ...setup, restSeconds: 45 }, 'b')
  const completed = updateBlocks(custom, [block], true, start + 1000)
  assert.equal(completed.restUntil, start + 46000)
  assert.equal(updateBlocks(completed, [block], false, start + 3000).restUntil, start + 46000)
  assert.equal(updateBlocks(completed, [block], true, start + 10000).restUntil, start + 55000)
})

test('rest counts partial seconds, adjusts from deadline, skips and clears stale timers on restore', () => {
  const resting = updateBlocks(draft, [block], true, start)
  const raw = JSON.stringify(resting)
  const deadline = restore(raw, start + 12000).restUntil
  assert.equal(remainingSeconds(deadline, start + 12999), 78)
  assert.equal(adjustRest(deadline, 15, start + 12000), start + 105000)
  assert.equal(adjustRest(deadline, -15, start + 12000), start + 75000)
  assert.equal(adjustRest(deadline, -15, deadline - 100), deadline - 100)
  assert.equal(adjustRest(deadline, 'skip', start), null)
  assert.equal(remainingSeconds(null, start), 0)
  assert.equal(remainingSeconds(deadline, deadline), 0)
  assert.equal(restore(raw, deadline + 5000).restUntil, null)
})

test('the rest ring keeps the adjusted span after backgrounding and draft recovery', () => {
  const resting = updateBlocks(draft, [block], true, start)
  const now = start + 30000
  for (const adjustment of [15, -15]) {
    const restUntil = adjustRest(resting.restUntil, adjustment, now)
    const saved = restore(JSON.stringify({ ...resting, restUntil }), now)
    const duration = saved.restUntil - saved.restStartedAt
    assert.equal(duration, (90 + adjustment) * 1000)
    assert.equal(restFraction(restUntil - now, duration), (60 + adjustment) / (90 + adjustment))
    assert.equal(restFraction(restUntil - now - 15000, duration), (45 + adjustment) / (90 + adjustment))
    assert.equal(restFraction(-200, duration), 0)
    assert.equal(restFraction(duration + 500, duration), 1)
  }
  assert.equal(restFraction(0, 0), 0)
})
