import test from 'node:test'
import assert from 'node:assert/strict'
import { calendarDay } from '../lib/schedule.ts'
test('current schedule does not rewrite historical dates',()=>{
  const day='2026-01-01'
  assert.equal(calendarDay('2025-12-31',day,false,'Push'),'')
  assert.equal(calendarDay(day,day,true,'Push'),'Workout')
  assert.equal(calendarDay(day,day,false,'Push'),'Scheduled · Push')
  assert.equal(calendarDay('2026-01-02',day,false),'Rest day')
})
