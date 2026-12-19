import assert from 'node:assert/strict'
import test from 'node:test'
import { chartPoints, startOfRange, dayKey } from '../lib/dates.ts'

test('dates use local calendar days and clamp to shorter months', () => {
  assert.equal(dayKey(new Date(2026, 0, 1, 0, 5)), '2026-01-01')
  assert.equal(startOfRange('2026-01-01', 'Week'), '2025-12-26')
  assert.equal(startOfRange('2024-03-31', 'Month'), '2024-02-29')
  assert.equal(startOfRange('2025-05-31', '3 months'), '2025-02-28')
  assert.equal(startOfRange('2025-08-31', '6 months'), '2025-02-28')
  assert.equal(startOfRange('2024-02-29', 'Year'), '2023-02-28')
})

test('custom dates include both ends and space measurements by elapsed days', () => {
  const rows = [1, 2, 3, 6, 7].map(day => ({ measured_on: '2026-03-0' + day, weight_kg: 72 }))
  assert.deepEqual(chartPoints(rows, '2026-03-02', '2026-03-06').map(p => p.fraction), [0, 0.25, 1])
  assert.equal(chartPoints(rows, '2026-03-01', '2026-03-01')[0].fraction, 0.5)
  assert.deepEqual(chartPoints(rows, '2026-03-06', '2026-03-01'), [])
})
