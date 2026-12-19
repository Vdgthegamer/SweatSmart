import assert from 'node:assert/strict'
import test from 'node:test'
import { displayWeight, parseKg, weightUpdate } from '../lib/weight.ts'

test('kg bounds are inclusive and malformed values are rejected', () => {
  for (const text of ['20', '300', '70.5', '70,5']) {
    assert.equal(parseKg({ text, unit: 'kg' }), Number(text.replace(',', '.')))
  }
  for (const text of ['', ' ', '19.999', '300.01', '70kg', '-80', '2e2', '70..2']) {
    assert.equal(weightUpdate({ text, unit: 'kg' }), null)
  }
})

test('lb validation uses the exact kg limits', () => {
  for (const text of ['44.09', '661.39']) assert.equal(parseKg({ text, unit: 'lb' }), null)
  for (const text of ['44.10', '661.38']) assert.ok(parseKg({ text, unit: 'lb' }))
  assert.deepEqual(weightUpdate({ text: '100', unit: 'lb' }), { bodyweight_kg: 45.359237 })
})

test('display precision is independent of the saved weight', () => {
  assert.equal(displayWeight(null, 'kg'), '')
  assert.equal(displayWeight(70, 'lb'), '154.32')
  assert.deepEqual(weightUpdate(null), {})
  const edit = { text: '70.12345', unit: 'kg' }
  for (const unit of ['lb', 'kg', 'lb']) {
    displayWeight(parseKg(edit), unit)
    assert.deepEqual(weightUpdate(edit), { bodyweight_kg: 70.12345 })
  }
})
