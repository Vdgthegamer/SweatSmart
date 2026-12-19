import Ionicons from '@expo/vector-icons/Ionicons'
import { Link } from 'expo-router'
import { GoalSetup } from '../../components/WeeklyGoal'
import { useState } from 'react'
import { ActivityIndicator, Keyboard, Pressable, ScrollView, Text, TextInput } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../../lib/auth'
import { dayKey } from '../../lib/dates'
import { useTheme } from '../../lib/theme'
import { useWeights } from '../../lib/useWeights'
import { displayWeight, parseKg, type Unit } from '../../lib/weight'
import { Action } from '../../components/Action'
import { DateField } from '../../components/DateField'
import { StatsCard } from '../../components/StatsCard'
import { Consistency } from '../../components/Consistency'
import { MuscleDistribution } from '../../components/MuscleDistribution'
import { useTraining } from '../../lib/useTraining'
import { DeleteButton } from '../../components/DeleteButton'
import { WeightChart } from '../../components/WeightChart'

export default function Stats() {
  const { session } = useAuth()
  return session ? <StatsDashboard key={session.user.id} userId={session.user.id} /> : null
}

function StatsDashboard({ userId }: { userId: string }) {
  const { colors, dark } = useTheme()
  const { history, saving, save, failed, retry, deleting, removeWeight } = useWeights(userId)
  const { data, failed: trainingFailed, retry: reload } = useTraining(userId)
  const fallback = trainingFailed ? (
    <>
      <Text style={{ color: colors.error }}>Could not load your training history.</Text>
      <Action label="Retry" disabled={false} onPress={reload} />
    </>
  ) : <ActivityIndicator accessibilityLabel="Loading workouts" color={colors.accent} />
  const [date, setDate] = useState(() => dayKey(new Date()))
  const [entry, setEntry] = useState<{ unit: Unit; text: string } | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const busy = saving || deleting
  const unit = history?.units ?? 'kg'
  const text = entry?.unit === unit ? entry.text : ''
  const existing = history?.rows.find(row => row.measured_on === date)

  function reset() {
    setError('')
    setNotice('')
  }

  async function submit() {
    Keyboard.dismiss()
    reset()
    const kg = parseKg({ text, unit })
    if (kg === null) {
      setError(unit === 'kg' ? 'Enter a weight from 20 to 300 kg.' : 'Enter 44.10–661.38 lb at two decimal places.')
      return
    }
    try {
      await save({ measured_on: date, weight_kg: kg })
      setEntry(null)
      setNotice(`Weight saved for ${date}.`)
    } catch {
      setError('Could not save your weight. Check your connection and retry.')
    }
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-6 px-5 py-6">
        <Text accessibilityRole="header" className="text-3xl font-bold" style={{ color: colors.text }}>Stats</Text>
        <Link href="/records" asChild>
          <Pressable accessibilityRole="link" className="flex-row items-center gap-3 border-b px-4 pb-4 pt-2 active:opacity-60"
            style={{ borderColor: colors.border }}>
            <Ionicons name="trophy-outline" size={24} color={colors.accent} />
            <Text className="flex-1 text-lg font-bold" style={{ color: colors.text }}>Personal records</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.muted} />
          </Pressable>
        </Link>
        <StatsCard title="Muscle distribution" icon="body-outline">
          {data && !trainingFailed ? <MuscleDistribution lifts={data.lifts} /> : fallback}
        </StatsCard>
        <StatsCard title="Workout consistency" icon="calendar-outline">
          {!data || trainingFailed ? fallback : data.goal === null
            ? <GoalSetup onSaved={reload} />
            : <Consistency days={data.days} goal={data.goal} />}
        </StatsCard>
        <StatsCard title="Bodyweight tracking" icon="scale-outline">
          {failed ? (
            <>
              <Text style={{ color: colors.error }}>Could not load your weight history. Check your connection and database setup.</Text>
              <Action label="Retry" disabled={false} onPress={retry} />
            </>
          ) : !history ? (
            <ActivityIndicator accessibilityLabel="Loading weights" color={colors.accent} />
          ) : (
            <>
              {history.bodyweight_kg !== null && (
                <Text className="text-base font-semibold" style={{ color: colors.text }}>
                  {history.rows.length ? 'Latest' : 'Profile weight'} · {displayWeight(history.bodyweight_kg, unit)} {unit}
                </Text>
              )}
              <DateField label="Measurement date" value={date} disabled={busy}
                onChange={value => { reset(); setDate(value) }} />
              {existing && (
                <Text style={{ color: colors.muted }}>
                  Recorded {displayWeight(existing.weight_kg, unit)} {unit}. Saving replaces this entry.
                </Text>
              )}
              <TextInput accessibilityLabel={`Bodyweight in ${unit}`} keyboardType="decimal-pad"
                keyboardAppearance={dark ? 'dark' : 'light'} editable={!busy}
                placeholder={`Weight (${unit})`} placeholderTextColor={colors.muted}
                value={text} onChangeText={value => { reset(); setEntry({ text: value, unit }) }}
                className="rounded-xl border p-4 text-lg"
                style={{ color: colors.text, borderColor: colors.border, backgroundColor: colors.background }} />
              {!!error && <Text accessibilityRole="alert" style={{ color: colors.error }}>{error}</Text>}
              {!!notice && <Text accessibilityRole="alert" style={{ color: colors.accent }}>{notice}</Text>}
              <Action label={saving ? 'Saving…' : existing ? 'Update weight' : 'Save weight'} disabled={busy} onPress={submit} />
              {existing && (
                <DeleteButton label="Delete weight entry" disabled={busy}
                  description={`This will delete your ${displayWeight(existing.weight_kg, unit)} ${unit} measurement from ${date}.`}
                  onConfirm={async () => {
                    reset()
                    try {
                      await removeWeight(existing)
                      setEntry(null)
                      setNotice(`Weight deleted for ${date}.`)
                    } catch {
                      setError('Could not confirm deletion. Refresh your history and try again.')
                      retry()
                    }
                  }} />
              )}
              <WeightChart rows={history.rows} unit={unit} />
            </>
          )}
        </StatsCard>
      </ScrollView>
    </SafeAreaView>
  )
}
