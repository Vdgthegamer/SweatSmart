import assert from 'node:assert/strict'
import test from 'node:test'
import { consistency, trainingWeek, weekNumber } from '../lib/consistency.ts'

const jan = n => '2026-01-' + String(n).padStart(2, '0')
const fiveDays = [4, 5, 7, 8, 10].map(jan)

test('Saturday closes a week and Sunday starts a new one across New Year', () => {
  assert.equal(weekNumber('2025-12-28'), weekNumber(jan(3)))
  assert.equal(weekNumber(jan(4)), weekNumber(jan(3)) + 1)
  const result = consistency([jan(3), jan(4)], jan(4), 1)
  assert.equal(result.count, 1)
  assert.equal(result.streak, 2)
})

test('five training days allow two rest days in any positions', () => {
  const result = consistency(fiveDays, jan(10), 5)
  assert.equal(result.count, 5)
  assert.equal(result.streak, 1)
  for (const day of fiveDays) assert.equal(result.status(day), 'trained')
  assert.equal(result.status(jan(6)), 'rest')
  assert.equal(result.status(jan(9)), 'rest')
})

test('two rest days protect a streak until the third day off has ended', () => {
  const tuesday = consistency(fiveDays, jan(13), 5)
  assert.equal(tuesday.streak, 1)
  assert.equal(tuesday.status(jan(13)), 'open')
  const wednesday = consistency(fiveDays, jan(14), 5)
  assert.equal(wednesday.streak, 0)
  assert.equal(wednesday.status(jan(13)), 'missed')
  const completed = consistency([...fiveDays, ...[13, 14, 15, 16, 17].map(jan)], jan(17), 5)
  assert.equal(completed.streak, 2)
})

test('duplicates cannot fill missed days and future workouts do not count', () => {
  const result = consistency([...fiveDays, ...[11, 11, 12, 13, 14, 18].map(jan)], jan(17), 5)
  assert.equal(result.count, 4)
  assert.equal(result.streak, 1)
  assert.equal(result.status(jan(18)), 'open')
  assert.equal(consistency([...fiveDays, ...[11, 11, 12, 13, 14].map(jan)], jan(18), 5).streak, 0)
})

test('rest allowance follows the entire week across month boundaries', () => {
  const days = ['2026-03-29', '2026-04-02']
  const result = consistency(days, '2026-04-03', 5)
  assert.equal(result.status('2026-03-30'), 'rest')
  assert.equal(result.status('2026-03-31'), 'rest')
  assert.equal(result.status('2026-04-01'), 'missed')
  assert.equal(consistency(days, '2026-04-03', 4).status('2026-04-01'), 'rest')
})

test('seven days allow no rest, empty calendars and pre-training weeks stay neutral', () => {
  assert.equal(consistency([], jan(10), 5).status(jan(5)), 'open')
  const result = consistency(fiveDays, jan(10), 7)
  assert.equal(result.streak, 0)
  assert.equal(result.status(jan(3)), 'open')
  assert.equal(result.status(jan(6)), 'missed')
  assert.equal(consistency([4,5,6,7,8,9,10].map(jan), jan(10), 7).streak, 1)
})

test('weekly overview spans New Year, counts each training day once and excludes future workouts', () => {
  const days = ['2025-12-27', '2025-12-28', jan(1), jan(1), jan(3)]
  const week = trainingWeek(days, jan(2))
  assert.equal(week.length, 7)
  assert.equal(week[0].key, '2025-12-28')
  assert.equal(week[6].key, jan(3))
  assert.deepEqual(week.filter(d => d.trained).map(d => d.key), ['2025-12-28', jan(1)])
  assert.equal(week.filter(d => d.trained).length, consistency(days, jan(2), 3).count)
  assert.ok(trainingWeek(days, jan(4)).every(d => !d.trained))
})
