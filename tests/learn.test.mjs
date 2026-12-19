import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { formGuide } from '../lib/formGuides.ts'
import { demoLink, matchesSearch } from '../lib/learn.ts'
import { muscleName, muscles } from '../lib/training.ts'

const press = {
  name: 'Bench press', movement_type: 'push', equipment: 'Barbell',
  primary_muscle: 'Chest', secondary_muscles: ['Shoulders', 'Triceps'], media_url: null,
}

test('every starter movement has three form cues and mapped primary and secondary muscles', () => {
  const sql = readFileSync(new URL('../supabase/migrations/004_workout_logging.sql', import.meta.url), 'utf8')
  const starters = [...sql.matchAll(/^  \('([^']+)', '([^']+)', (.*), '[^']+', '[^']+'\)/gm)]
  assert.equal(starters.length, 32)
  for (const [, name, primary, secondary] of starters) {
    const guide = formGuide(name)
    assert.equal(guide?.length, 3, name)
    assert.ok(guide.every(step => step.trim().length > 0))
    for (const label of [primary, ...[...secondary.matchAll(/'([A-Za-z ]+)'/g)].map(match => match[1])]) {
      assert.ok(muscles.includes(muscleName(label)), label)
    }
  }
  assert.equal(formGuide('Unknown exercise'), undefined)
})

test('movement filters combine with equipment, secondary muscles and aliases', () => {
  assert.ok(matchesSearch(press, 'barbell triceps', 'Push'))
  assert.ok(matchesSearch(press, 'PECS', 'All'))
  assert.ok(matchesSearch({ ...press, name: 'Push-up', equipment: null }, 'pushup', 'All'))
  assert.equal(matchesSearch(press, 'bench', 'Legs'), false)
  assert.equal(matchesSearch(press, 'bench dumbbell', 'All'), false)
})

test('linked demos take priority and missing or unsafe links use a labeled search', () => {
  const media_url = 'https://example.org/demo'
  assert.equal(demoLink({ ...press, media_url }).url, media_url)
  for (const link of [null, 'javascript:alert(1)']) {
    const demo = demoLink({ ...press, media_url: link })
    assert.match(demo.label, /YouTube/)
    assert.equal(new URL(demo.url).searchParams.get('search_query'), 'Barbell Bench press exercise proper form')
  }
})

test('the expanded library adds 153 distinct exercises with specific guides and mapped muscles', () => {
  const read = file => readFileSync(new URL('../supabase/migrations/' + file, import.meta.url), 'utf8')
  const names = new Set([...read('004_workout_logging.sql').matchAll(/^  \('([^']+)'/gm)].map(m => m[1].toLowerCase()))
  const sql = read('008_exercise_library.sql').split('insert into public.exercises')[1]
  const additions = [...sql.matchAll(/^  \('([^']+)', '([^']+)', array\[([^\]]*)\](?:::text\[\])?, '([^']+)', '(push|pull|legs|other)'\)/gm)]
  assert.equal(additions.length, 153)
  const guides = new Set()
  for (const [, name, primary, secondary] of additions) {
    names.add(name.toLowerCase().trim())
    const guide = formGuide(name)
    assert.equal(guide?.length, 3, name)
    assert.ok(guide.every(step => step.trim().length > 0), name)
    guides.add(guide.join(' '))
    for (const muscle of [primary, ...Array.from(secondary.matchAll(/'([^']*)'/g), m => m[1])]) {
      assert.ok(muscles.includes(muscleName(muscle)), name + ' / ' + muscle)
    }
  }
  assert.equal(names.size, 185)
  assert.equal(guides.size, 153)
})

test('equipment and primary muscle filters combine with search without admitting secondary matches', () => {
  const incline = { ...press, equipment: 'Dumbbells', name: 'Incline dumbbell press', primary_muscle: 'Upper chest' }
  assert.ok(matchesSearch(incline, 'triceps', 'Push', 'Dumbbells', 'Chest'))
  assert.ok(matchesSearch({ ...incline, equipment: 'Dumbbell' }, '', 'All', 'Dumbbells'))
  assert.equal(matchesSearch(incline, '', 'All', 'Barbell'), false)
  assert.equal(matchesSearch(incline, '', 'All', 'Dumbbells', 'Triceps'), false)
  assert.ok(matchesSearch({ ...press, name: 'Leg curl', equipment: 'Machine' }, 'lying leg curl', 'All', 'Machine'))
  assert.ok(matchesSearch({ ...press, name: 'Captain’s chair leg raise' }, "captain's", 'All'))
})
