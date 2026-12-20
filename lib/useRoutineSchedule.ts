import { useFocusEffect, useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
import { AppState } from 'react-native'
import { useActiveWorkout } from './activeWorkout'
import { useAuth } from './auth'
import { dayKey } from './dates'
import { routineIntro } from './routineTemplates'
import type { Routine } from './routines'
import { assignment, type Assignment, type Plan } from './schedule'
import { matchesDay, type Exercise } from './workout'
import type { HomeProfile } from './useWorkoutHome'

export function useRoutineSchedule(userId: string) {
  const { client } = useAuth()
  const { start, draft } = useActiveWorkout()
  const router = useRouter()
  const [rows, setRows] = useState<Routine[]>()
  const [week, setWeek] = useState<Assignment[]>()
  const [today, setToday] = useState(() => new Date().getDay())
  const [attempt, refresh] = useState(0)
  const reload = () => refresh(n => n + 1)
  const [failed, fail] = useState(false)
  const [scheduleError, failSchedule] = useState(false)
  useFocusEffect(useCallback(() => {
    const controller = new AbortController()
    const { signal } = controller
    function tick() { setToday(new Date().getDay()) }
    tick()
    const timer = setInterval(tick, 15000)
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') { tick(); refresh(n => n + 1) }
    })
    async function load() {
      const [saved, schedule] = await Promise.all([
        client.from('routines').select('id,name,items:routine_exercises(*)').eq('user_id', userId)
          .order('name').order('position', { referencedTable: 'items' }).abortSignal(signal).returns<Routine[]>(),
        client.from('routine_schedule').select('weekday,routine_id,template').eq('user_id', userId)
          .abortSignal(signal).returns<Assignment[]>(),
      ])
      if (signal.aborted) return
      fail(!!saved.error)
      failSchedule(!!schedule.error)
      setRows(saved.data ?? [])
      setWeek(schedule.data ?? [])
    }
    void load().catch(() => { if (!signal.aborted) { fail(true); failSchedule(true) } })
    return () => { controller.abort(); clearInterval(timer); listener.remove() }
  }, [client, userId, attempt]))

  async function assign(day: number, plan: Plan | null) {
    const row = plan && assignment(day, plan)
    const table = client.from('routine_schedule')
    const { error } = row
      ? await table.upsert({ ...row, user_id: userId }, { onConflict: 'user_id,weekday' })
      : await table.delete().eq('user_id', userId).eq('weekday', day)
    if (error) throw error
    setWeek(current => [...(current ?? []).filter(r => r.weekday !== day), ...(row ? [row] : [])])
    reload()
  }

  function launch(routine: Plan, profile: HomeProfile & { exercises: Exercise[] }) {
    if (draft !== null) return
    const { exercises, rest_seconds, units, display_name } = profile
    const preset = 'day' in routine ? routine : null
    start({
      routineId: routine.id, template: preset?.name, type: routine.name, date: dayKey(new Date()), plan: routine.items,
      exercises: preset ? exercises.filter(e => matchesDay(e, preset.day)) : exercises,
      restSeconds: rest_seconds, unit: units,
    }, preset ? routineIntro(preset, display_name) : '')
    router.push('/workout')
  }
  return { today, rows, week, reload, failed, scheduleError, assign, launch }
}
