import { useState } from 'react'
import { Pressable, Text } from 'react-native'
import { useRouter } from 'expo-router'
import { useActiveWorkout } from '../lib/activeWorkout'
import { dayKey } from '../lib/dates'
import { useTheme } from '../lib/theme'
import { matchesDay, workoutDays, type Exercise } from '../lib/workout'
import type { Unit } from '../lib/weight'
import { TrainingBanner } from './TrainingBanner'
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
  const days = workoutDays(split_type)
  const [type, setType] = useState<string | null>(split_type === 'Full Body' ? days[0] : null)
  const choices = type === 'Other' ? exercises : type ? exercises.filter(e => matchesDay(e, type)) : []

  if (!open) {
    return (
      <TrainingBanner title="Let’s train" detail={[split_type, units + ' · ' + restSeconds + 's rest'].filter(Boolean).join('\n')}
        onPress={() => {
          setDate(dayKey(new Date()))
          setOpen(true)
        }} />
    )
  }

  return (
    <Section title="New workout">
      <DateField label="Workout date" value={date} onChange={setDate} />
      <Choices label="Choose your workout" options={days} value={type} disabled={false} onSelect={setType} />
      {type && !choices.length && <Text style={{ color: colors.error }}>No exercises available for this day.</Text>}
      <Action label={type ? 'Begin ' + type : 'Begin workout'} disabled={!choices.length} onPress={() => {
        if (!type || !choices.length) return
        start({ type, date, exercises, unit: units, restSeconds })
        router.push('/workout')
      }} />
      <Pressable accessibilityRole="button" className="min-h-[44px] items-center justify-center py-2" onPress={() => setOpen(false)}>
        <Text style={{ color: colors.muted }}>Cancel</Text>
      </Pressable>
    </Section>
  )
}
