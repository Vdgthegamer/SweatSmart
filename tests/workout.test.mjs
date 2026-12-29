import test from 'node:test'
import assert from 'node:assert/strict'
import { workoutOptions, changeSet, firstSet, matchesDay, quickPicks, removeSet, splitDays, validateSet, workoutPayload } from '../lib/workout.ts'

const pushup = { id: 'a', equipment: 'Bodyweight', name: 'Push-up' }
const press = { id: 'b', equipment: 'Barbell', name: 'Bench press' }
const entry = { weight: '100', reps: '8', feel: 4 }
const session = { id: 'draft', unit: 'lb', date: '2026-01-01', type: 'Push' }

test('save includes each exercise and set in kg with the selected date and stable ID', () => {
  const draft = { ...session, blocks: [
    { exercise: pushup, sets: [{ ...firstSet(pushup), reps: '10' }] },
    { exercise: press, sets: [entry, { ...entry, weight: '10,5' }] },
  ] }
  const { payload } = workoutPayload(draft)
  assert.deepEqual(payload, {
    p_id: 'draft', p_day: session.date, p_type: 'Push', p_sets: [
      { exercise_id: 'a', weight_kg: 0, reps: 10, feel: 3 },
      { exercise_id: 'b', weight_kg: 45.359237, reps: 8, feel: 4 },
      { exercise_id: 'b', weight_kg: 10.5 * 0.45359237, reps: 8, feel: 4 },
    ],
  })
  assert.deepEqual(workoutPayload(draft).payload, payload)
})

test('empty workouts and invalid fields prevent saving even with other valid sets', () => {
  assert.ok(workoutPayload({ ...session, blocks: [] }).error)
  for (const change of [{ weight: '' }, { weight: '-1' }, { weight: '1e3' }, { reps: '1.5' },
    { reps: '0' }, { reps: '' }, { feel: 6 }, { feel: 0 }]) {
    const blocks = [{ exercise: press, sets: [entry, { ...entry, ...change }] }]
    assert.match(workoutPayload({ ...session, blocks }).error, /Bench press, set 2/)
  }
})

test('lifting weights do not use the bodyweight limits', () => {
  const blocks = [{ exercise: press, sets: ['2.5', '310'].map(weight => ({ ...entry, weight })) }]
  assert.deepEqual(workoutPayload({ ...session, unit: 'kg', blocks }).payload.p_sets.map(s => s.weight_kg), [2.5, 310])
})

test('day choices follow the saved split and only matching exercises pass', () => {
  assert.deepEqual(splitDays('Push/Pull/Legs'), ['Push', 'Pull', 'Legs'])
  assert.deepEqual(splitDays('Upper/Lower'), ['Upper', 'Lower'])
  assert.deepEqual(splitDays('Full Body'), ['Full Body'])
  assert.ok(splitDays('Bro Split').includes('Arms'))
  assert.deepEqual(splitDays('Custom Split'), splitDays(null))
  const bench = { ...press, primary_muscle: 'Chest', movement_type: 'push' }
  const curl = { primary_muscle: 'Biceps', movement_type: 'pull' }
  const squat = { primary_muscle: 'Quads', movement_type: 'legs' }
  const deadlift = { primary_muscle: 'Glutes', movement_type: 'pull' }
  const catalog = [bench, curl, squat, deadlift]
  const pick = day => catalog.filter(item => matchesDay(item, day))
  assert.deepEqual(pick('Push'), [bench])
  assert.deepEqual(pick('Pull'), [curl, deadlift])
  assert.deepEqual(pick('Legs'), [squat])
  assert.deepEqual(pick('Arms'), [curl])
  assert.deepEqual(pick('Chest'), [bench])
  assert.deepEqual(pick('Upper'), [bench, curl])
  assert.deepEqual(pick('Lower'), [squat, deadlift])
  assert.deepEqual(pick('Full Body'), catalog)
})

test('quick picks default to starter values and display pounds when selected', () => {
  assert.deepEqual(quickPicks([], 'kg'), { weight: ['5', '7.5', '10'], reps: ['8', '10', '12'] })
  assert.deepEqual(quickPicks([], 'kg', 2.5).weight, ['5', '7.5', '10'])
  assert.deepEqual(quickPicks([], 'lb', 5).weight, ['10', '15', '20'])
  assert.deepEqual(quickPicks([{ weight_kg: 6, reps: 5 }], 'kg', 2.5).weight, ['6'])
  assert.deepEqual(quickPicks([], 'lb').weight, ['11.02', '16.53', '22.05'])
  assert.deepEqual(quickPicks([{ weight_kg: 45.359237, reps: 4 }], 'lb'), { weight: ['100'], reps: ['4'] })
})

test('history suggests the most recent distinct weights and rep counts independently', () => {
  const history = [[20, 5], [20, 8], [10, 8], [0, 12], [5, 6]].map(([weight_kg, reps]) => ({ weight_kg, reps }))
  assert.deepEqual(quickPicks(history, 'kg'), { weight: ['20', '10', '0'], reps: ['5', '8', '12'] })
})

test('changing or removing a previous set leaves an unfinished next set intact', () => {
  const next = { weight: '40', reps: '', feel: 2 }
  const block = { exercise: press, sets: [entry, next], closed: false }
  assert.ok(validateSet(next, 'kg').error)
  const edited = changeSet(block, 0, { ...entry, reps: '6' })
  assert.equal(edited.sets[0].reps, '6')
  assert.equal(edited.sets[1], next)
  assert.equal(edited.closed, false)
  assert.deepEqual(changeSet(edited, 0, entry), block)
  assert.deepEqual(removeSet(block, 0), { ...block, sets: [next] })
  assert.deepEqual(removeSet(block, 1), { ...block, sets: [entry], closed: true })
})

test('only finished exercises unlock the workout summary and completed movements leave the picker', () => {
  const bench = { ...press, movement_type: 'push', primary_muscle: 'Chest' }
  const push = { ...pushup, movement_type: 'push', primary_muscle: 'Chest' }
  const row = { id: 'c', movement_type: 'pull', primary_muscle: 'Lats' }
  const options = (...blocks) => workoutOptions({ ...session, exercises: [bench, push, row], blocks })
  assert.deepEqual(options(), { active: undefined, available: [bench, push, row], remaining: [bench, push], canFinish: false })

  const logging = { exercise: bench, sets: [entry] }
  assert.equal(options(logging).canFinish, false)
  const closed = { ...logging, closed: true }
  assert.equal(options(closed).active, closed)
  assert.equal(options(closed).canFinish, false)
  const done = { ...closed, finished: true }
  assert.deepEqual(options(done), { active: undefined, available: [push, row], remaining: [push], canFinish: true })

  const next = { exercise: push, sets: [entry], closed: true }
  assert.equal(options(done, next).canFinish, false)
  const last = { ...next, finished: true }
  assert.deepEqual(options(done, last), { active: undefined, available: [row], remaining: [], canFinish: true })
  assert.equal(options(closed, last).active, closed)
  assert.deepEqual(options(closed, last).remaining, [])
  assert.equal(options(last).remaining[0], bench)
  const { payload } = workoutPayload({ ...session, blocks: [done, last] })
  assert.deepEqual(payload.p_sets.map(set => set.exercise_id), [bench.id, push.id])
})

test('specific muscle labels stay in the right workout splits and completed IDs stay hidden', () => {
  const incline = { ...press, primary_muscle: 'Upper chest', movement_type: 'push' }
  const decline = { ...incline, id: 'c', primary_muscle: 'Lower chest' }
  const fly = { ...incline, id: 'd', primary_muscle: 'Rear delts', movement_type: 'pull' }
  assert.ok(matchesDay(fly, 'Shoulders'))
  assert.ok(matchesDay(fly, 'Pull'))
  assert.equal(matchesDay(fly, 'Push'), false)
  assert.ok(matchesDay({ ...fly, primary_muscle: 'Wrist flexors' }, 'Arms'))
  assert.ok(matchesDay({ ...fly, primary_muscle: 'Gluteus maximus' }, 'Lower'))
  const { remaining } = workoutOptions({
    ...session, type: 'Chest', exercises: [incline, decline, fly],
    blocks: [{ exercise: incline, sets: [entry], finished: true }],
  })
  assert.deepEqual(remaining, [decline])
  assert.equal(firstSet({ ...fly, equipment: 'Resistance band' }).weight, '0')
})

test('extend beyond a split or preset without duplicating exercises or sessions', async () => {
  const { workoutDays } = await import('../lib/workout.ts')
  assert.deepEqual(workoutDays('Push/Pull/Legs'), ['Push','Pull','Legs','Other'])
  const bench = {...press, primary_muscle:'Chest', movement_type:'push'}
  const abs = {id:'abs',primary_muscle:'Abs',movement_type:'other'}
  const draft = {...session,exercises:[bench,abs],blocks:[{exercise:bench,sets:[entry],finished:true}]}
  for (const data of [draft,{...draft,type:'Preset',plan:[],planDay:'Push'}]) {
    assert.deepEqual(workoutOptions(data).remaining,[])
    assert.deepEqual(workoutOptions(data).available,[abs])
  }
  assert.deepEqual(workoutOptions({...draft,type:'Other',blocks:[]}).remaining,[bench,abs])
  draft.blocks.push({exercise:abs,sets:[entry],finished:true})
  assert.equal(workoutPayload(draft).payload.p_sets.length,2)
  assert.equal(workoutPayload(draft).payload.p_id,session.id)
})
