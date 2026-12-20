import { useCompactLayout } from '../lib/useCompactLayout'
import { useFocusEffect, useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native'
import { useActiveWorkout } from '../lib/activeWorkout'
import { useAuth } from '../lib/auth'
import { dayKey } from '../lib/dates'
import type { Routine } from '../lib/routines'
import { useTheme } from '../lib/theme'
import type { Exercise } from '../lib/workout'
import type { Unit } from '../lib/weight'
import { Action } from './Action'
import { DeleteButton } from './DeleteButton'
import { RoutineEditor } from './RoutineEditor'
import { Section } from './Section'

export function Routines({ exercises, units, rest_seconds }: { exercises: Exercise[]; units: Unit; rest_seconds: number }) {
  const { client } = useAuth()
  const compact = useCompactLayout()
  const { colors } = useTheme()
  const { start } = useActiveWorkout()
  const router = useRouter()
  const [editing, edit] = useState<Routine>()
  const [rows, set] = useState<Routine[]>()
  const [error, fail] = useState(false)
  const [attempt, retry] = useState(0)
  const reload = () => retry(n => n + 1)
  useFocusEffect(useCallback(() => {
    let live = true
    if (attempt) set(undefined)
    fail(false)
    async function load() {
      try {
        const { data, error } = await client.from('routines').select('id,name,items:routine_exercises(*)')
          .order('name').order('position', { referencedTable: 'items' }).returns<Routine[]>()
        if (error) throw error
        if (live) set(data)
      } catch { if (live) fail(true) }
    }
    void load()
    return () => { live = false }
  }, [attempt, client]))
  return (
    <Section title="My routines">
      {error ? <Action label="Couldn’t load routines · Retry" onPress={reload} disabled={false} />
        : !rows ? <ActivityIndicator color={colors.accent} />
        : !rows.length ? <Text style={{ color: colors.muted }}>Plan your first routine or save one after training.</Text>
        : rows.map(r => (
          <View key={r.id} className="flex-row flex-wrap items-center gap-2">
            <Pressable accessibilityRole="button" className="min-h-[44px] justify-center"
              style={compact ? { width:'100%' } : { flex:1 }} onPress={() => edit(r)}>
              <Text className="font-bold" style={{ color: colors.text }}>{r.name}</Text>
              <Text style={{ color: colors.muted }}>{r.items.length} {r.items.length === 1 ? 'exercise' : 'exercises'} · Edit</Text>
            </Pressable>
            <Action label="Start" disabled={!r.items.length} onPress={() => {
              start({ type: r.name, date: dayKey(new Date()), exercises, plan: r.items, restSeconds: rest_seconds, unit: units })
              router.push('/workout')
            }} />
            <DeleteButton iconOnly label="Delete routine" description={r.name} disabled={false} onConfirm={async () => {
              const { error } = await client.from('routines').delete().eq('id',r.id)
              if (error) Alert.alert('Could not delete routine')
              reload()
            }} />
          </View>
        ))}
      <Pressable className="min-h-[44px] justify-center py-2" onPress={() => edit({ name: '', items: [] })}>
        <Text className="font-semibold" style={{ color: colors.accent }}>+ Create routine</Text>
      </Pressable>
      {editing && <RoutineEditor initial={editing} exercises={exercises} close={saved => {
        edit(undefined)
        if (saved) reload()
      }} />}
    </Section>
  )
}
