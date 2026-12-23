import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { suggestedRoutines } from '../lib/routineTemplates'
import { resolvePlan, weekdays, type Plan } from '../lib/schedule'
import { useTheme } from '../lib/theme'
import type { useRoutineSchedule } from '../lib/useRoutineSchedule'
import type { Exercise } from '../lib/workout'
import { RoutineRow } from './RoutineRow'

type Props = {
  schedule: ReturnType<typeof useRoutineSchedule>
  exercises: Exercise[]
  split: string | null
  onStart: (plan: Plan) => void
}

export function WeeklySchedule({ schedule, exercises, split, onStart }: Props) {
  const { colors } = useTheme()
  const { rows, week, today, assign, reload, failed, scheduleError } = schedule
  const [open, show] = useState(false)
  const [day, choose] = useState<number | null>(null)
  const [busy, wait] = useState(false)
  const [error, fail] = useState(false)
  if (failed || scheduleError) return (
    <Pressable accessibilityRole="button" className="min-h-[44px] justify-center" onPress={reload}>
      <Text style={{ color: colors.error }}>Couldn’t load weekly schedule · Retry</Text>
    </Pressable>
  )
  if (!rows || !week) return <ActivityIndicator color={colors.accent} />
  // A later split change must not silently clear an existing assignment.
  const all = suggestedRoutines(null, exercises)
  const lookup = (index: number) => resolvePlan(week.find(r => r.weekday === index), all, rows)
  const current = lookup(today)
  function back() {
    if (busy) return
    fail(false)
    if (day === null) show(false)
    else choose(null)
  }
  async function save(plan: Plan | null) {
    if (day === null || busy) return
    wait(true)
    fail(false)
    try {
      await assign(day, plan)
      choose(null)
    } catch { fail(true) }
    finally { wait(false) }
  }
  function option(plan: Plan) {
    return (
      <Pressable key={plan.id ?? plan.name} accessibilityRole="button" disabled={busy || !plan.items.length}
        className="min-h-[52px] justify-center rounded-xl p-3" style={{ backgroundColor: colors.card }} onPress={() => save(plan)}>
        <Text className="font-semibold" style={{ color: colors.text }}>{plan.name}</Text>
        <Text style={{ color: colors.muted }}>{plan.items.length} exercises</Text>
      </Pressable>
    )
  }
  return (
    <View className="rounded-3xl border px-4 py-2" style={{ backgroundColor: colors.card, borderColor: colors.border }}>
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.muted }}>{current ? 'Today’s routine' : weekdays[today]}</Text>
        <Pressable accessibilityRole="button" onPress={() => show(true)} className="min-h-[44px] flex-row items-center gap-2">
          <Ionicons name="calendar-outline" size={18} color={colors.accent} />
          <Text className="font-semibold" style={{ color: colors.accent }}>Weekly schedule</Text>
        </Pressable>
      </View>
      {current ? <RoutineRow key={current.id ?? current.name} routine={current} exercises={exercises}
        onStart={() => { if (new Date().getDay() === today) onStart(current); else reload() }} />
        : <Text className="pb-2" style={{ color: colors.muted }}>
          {week.some(r => r.weekday === today) ? 'Routine unavailable. Choose another in Weekly schedule.' : 'No routine scheduled today.'}
        </Text>}
      <Modal visible={open} animationType="slide" onRequestClose={back}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
          <View className="flex-1 gap-3 px-5">
            <Pressable accessibilityRole="button" disabled={busy} onPress={back} className="min-h-[44px] justify-center">
              <Text className="font-bold" style={{ color: colors.accent }}>{day === null ? 'Done' : '‹ Back'}</Text>
            </Pressable>
            <Text accessibilityRole="header" className="text-2xl font-bold" style={{ color: colors.text }}>
              {day === null ? 'Weekly schedule' : 'Every ' + weekdays[day]}
            </Text>
            <Text style={{ color: colors.muted }}>{day === null ? 'Tap a day to set a repeating routine.' : 'Tap a routine to assign it to this day.'}</Text>
            {busy && <ActivityIndicator color={colors.accent} />}
            {error && <Text accessibilityRole="alert" style={{ color: colors.error }}>Couldn’t save. Please try again.</Text>}
            <ScrollView key={day ?? 'week'} contentContainerClassName="gap-3 pb-6">
              {day === null ? weekdays.map((name, i) => (
                <Pressable key={name} accessibilityRole="button" onPress={() => choose(i)}
                  className="min-h-[60px] flex-row items-center gap-2 rounded-xl p-4" style={{ backgroundColor: colors.card }}>
                  <View className="flex-1 gap-1">
                    <Text className="font-bold" style={{ color: today === i ? colors.accent : colors.text }}>{name}{today === i ? ' · Today' : ''}</Text>
                    <Text style={{ color: colors.muted }}>{lookup(i)?.name ?? (week.some(r => r.weekday === i) ? 'Unavailable' : 'Unassigned')}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                </Pressable>
              )) : <>
                {week.some(r => r.weekday === day) && <Pressable accessibilityRole="button" disabled={busy}
                  className="min-h-[44px] justify-center" onPress={() => save(null)}>
                  <Text style={{ color: colors.error }}>Clear {weekdays[day]} · {lookup(day)?.name ?? 'Unavailable'}</Text>
                </Pressable>}
                {!!rows.length && <Text className="font-bold" style={{ color: colors.text }}>My routines</Text>}
                {rows.map(option)}
                <Text className="font-bold" style={{ color: colors.text }}>For you</Text>
                {suggestedRoutines(split, exercises).map(option)}
              </>}
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  )
}
