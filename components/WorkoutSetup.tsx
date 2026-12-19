import { useState } from 'react'
import { Pressable, Text } from 'react-native'
import { useRouter } from 'expo-router'
import { useActiveWorkout } from '../lib/activeWorkout'
import { dayKey } from '../lib/dates'
import { useTheme } from '../lib/theme'
import { matchesDay, splitDays, type Exercise } from '../lib/workout'
import type { Unit } from '../lib/weight'
import { Section } from './Section'
import { Action } from './Action'
import { Choices } from './Choices'
import { DateField } from './DateField'

type Props = { exercises: Exercise[]; split_type: string | null; units: Unit; restSeconds: number }

export function WorkoutSetup({ exercises, split_type, units, restSeconds }: Props) {
  const { colors } = useTheme()
  const router = useRouter()
  const { start } = useActiveWorkout()
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState(() => dayKey(new Date()))
  const days = splitDays(split_type)
  const [type, setType] = useState<string | null>(days.length === 1 ? days[0] : null)
  const choices = type ? exercises.filter(e => matchesDay(e, type)) : []

  return (
    <Section title="Training">
      <Text className="text-lg font-bold" style={{ color: colors.text }}>
        {split_type || 'New workout'} · {units}
      </Text>
      {!open ? (
        <Action label="Start workout" disabled={false} onPress={() => {
          setDate(dayKey(new Date()))
          setOpen(true)
        }} />
      ) : (
        <>
          <DateField label="Workout date" value={date} onChange={setDate} />
          <Choices label="Choose your workout" options={days} value={type} disabled={false} onSelect={setType} />
          {type && !choices.length && <Text style={{ color: colors.error }}>No exercises available for this day.</Text>}
          <Action label={type ? 'Begin ' + type : 'Begin workout'} disabled={!choices.length} onPress={() => {
            if (!type || !choices.length) return
            start({ type, date, exercises: choices, unit: units, restSeconds })
            router.push('/workout')
          }} />
          <Pressable accessibilityRole="button" className="items-center py-2" onPress={() => setOpen(false)}>
            <Text style={{ color: colors.muted }}>Cancel</Text>
          </Pressable>
        </>
      )}
    </Section>
  )
}
