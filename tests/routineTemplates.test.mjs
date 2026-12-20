import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { copyTemplate, routineIntro, suggestedRoutines } from '../lib/routineTemplates.ts'
import { validTarget } from '../lib/routines.ts'
import { matchesDay, splitDays } from '../lib/workout.ts'
import { begin, restore } from '../lib/workoutSession.ts'

// Read the actual seed names instead of duplicating the routine catalog in tests.
const read = file => readFileSync(new URL('../supabase/migrations/' + file, import.meta.url), 'utf8')
const seeds = read('004_workout_logging.sql') + '\n' + read('008_exercise_library.sql')
const exercises = Array.from(seeds.matchAll(/^  \('([^']+)', '([^']+)', .*, '([^']+)', '(push|pull|legs|other)'\)/gm),
  ([, name, primary_muscle, equipment, movement_type], i) =>
    ({ id: 'id-' + i, name, primary_muscle, equipment, movement_type }))

test('suggestions cover every day of each split with valid, distinct targets from the library', () => {
  assert.equal(exercises.length, 185)
  for (const split of ['Push/Pull/Legs', 'Upper/Lower', 'Bro Split', 'Full Body']) {
    const routines = suggestedRoutines(split, exercises)
    assert.deepEqual(new Set(routines.map(r => r.day)), new Set(splitDays(split)))
    for (const { day, items, sets } of routines) {
      assert.ok(items.length >= 3)
      assert.equal(sets, items.reduce((n, item) => n + item.target_sets, 0))
      assert.equal(new Set(items.map(item => item.exercise_id)).size, items.length)
      for (const target of items) {
        assert.ok(validTarget(target))
        assert.ok(matchesDay(exercises.find(e => e.id === target.exercise_id), day))
      }
    }
  }
})

test('full body offers three equipment options and custom or unset splits can browse every routine', () => {
  const all = suggestedRoutines(null, exercises)
  assert.equal(new Set(all.map(r => r.name)).size, 13)
  assert.deepEqual(suggestedRoutines('Custom Split', exercises), all)
  const full = suggestedRoutines('Full Body', exercises)
  assert.equal(full.length, 3)
  for (const routine of full.slice(1)) {
    for (const item of routine.items) {
      const exercise = exercises.find(e => e.id === item.exercise_id)
      assert.ok(routine.name.endsWith('Bodyweight') ? exercise.equipment === 'Bodyweight' : exercise.equipment.startsWith('Dumbbell'))
    }
  }
})

test('plans resolve database IDs in order, survive recovery and never launch with missing exercises', () => {
  const library = exercises.map(e => ({ ...e, id: 'new-' + e.id, name: e.name.toUpperCase() })).reverse()
  const [push] = suggestedRoutines('Push/Pull/Legs', library)
  assert.deepEqual(push.items.map(t => library.find(e => e.id === t.exercise_id).name),
    ['BENCH PRESS', 'OVERHEAD PRESS', 'LATERAL RAISE', 'TRICEPS PUSHDOWN'])
  const draft = begin({type: push.name, plan: push.items, exercises: library.filter(e => matchesDay(e, push.day)),
    date: '2026-12-21', unit: 'lb', restSeconds: 60}, 'test')
  assert.deepEqual(restore(JSON.stringify(draft), Date.now()), draft)
  const incomplete = library.filter(e => e.name !== 'BENCH PRESS')
  assert.deepEqual(suggestedRoutines('Push/Pull/Legs', incomplete).map(r => r.day), ['Pull', 'Legs'])
  assert.deepEqual(suggestedRoutines(null, []), [])
})

test('the workout introduction uses the chosen name and a cue for that plan, or a friendly fallback', () => {
  const [push, pull] = suggestedRoutines('Push/Pull/Legs', exercises)
  assert.equal(routineIntro(push, '  Alex  '), 'Let’s go, Alex! ' + push.cue)
  assert.notEqual(routineIntro(push, 'Alex'), routineIntro(pull, 'Alex'))
  assert.equal(routineIntro(push, null), 'Let’s go! ' + push.cue)
})

test('customizing a template creates an independent personal routine without an update ID', () => {
  const [push] = suggestedRoutines('Push/Pull/Legs', exercises)
  const original = structuredClone(push)
  const copy = copyTemplate(push)
  assert.deepEqual(copy, { name: 'My Push', items: push.items })
  copy.items[0].target_sets = 5
  copy.items.reverse()
  copy.items.pop()
  assert.deepEqual(push, original)
  assert.deepEqual(copyTemplate(push).items, original.items)
})
