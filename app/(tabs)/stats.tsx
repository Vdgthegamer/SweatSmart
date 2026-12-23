import { CardioStats } from '../../components/CardioStats'
import { Link } from 'expo-router'
import { GoalSummary } from '../../components/GoalSummary'
import { DashboardHeader } from '../../components/DashboardHeader'
import { TrainingWeek } from '../../components/TrainingWeek'
import { consistency } from '../../lib/consistency'
import { GoalSetup } from '../../components/WeeklyGoal'
import { useMemo, useState } from 'react'
import { ActivityIndicator, Keyboard, View, ScrollView, Text, TextInput } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../../lib/auth'
import { dayKey } from '../../lib/dates'
import { useTheme } from '../../lib/theme'
import { useWeights } from '../../lib/useWeights'
import { displayWeight, parseKg, type Unit } from '../../lib/weight'
import { Action } from '../../components/Action'
import { DateField } from '../../components/DateField'
import { RecordsLink, StatsCard } from '../../components/StatsCard'
import { Consistency } from '../../components/Consistency'
import { MuscleDistribution } from '../../components/MuscleDistribution'
import { useTraining } from '../../lib/useTraining'
import { WeightHistory } from '../../components/WeightHistory'
import { WeightChart } from '../../components/WeightChart'

export default function Stats() {
  const { session } = useAuth()
  return session ? <StatsDashboard key={session.user.id} userId={session.user.id} /> : null
}

function StatsDashboard({ userId }: { userId: string }) {
  const { colors, dark } = useTheme()
  const { history, saving, save, failed, retry, deleting, removeWeights } = useWeights(userId)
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

  const today = dayKey(new Date())
  const training = trainingFailed ? undefined : data
  const exerciseCount = useMemo(() => new Set(training?.lifts.map(lift => lift.exercise_id)).size, [training])
  const streak = useMemo(() => training?.goal
    ? consistency(training.days, today, training.goal).streak : 0, [training, today])
  const weightSummary = failed ? 'History unavailable · Open to retry' : !history ? 'Loading weights…' : history.bodyweight_kg !== null
    ? (history.rows.length ? 'Latest' : 'Profile weight') + ' · ' + displayWeight(history.bodyweight_kg, unit) + ' ' + unit
    : 'Log weight and view trends'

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
        contentContainerClassName="gap-5 px-5 py-6">
        <DashboardHeader stats />
        {!training && fallback}
        {training && <TrainingWeek days={training.days} goal={training.goal} today={today} />}
        <View className="rounded-3xl border px-4" style={{ backgroundColor: colors.card, borderColor: colors.border }}>
          <RecordsLink summary={exerciseCount
            ? exerciseCount + (exerciseCount === 1 ? ' exercise tracked' : ' exercises tracked')
            : 'View best lifts by muscle'} />
          <StatsCard title="Muscle distribution" icon="body-outline" summary="Explore your training heatmap">
            {data && !trainingFailed ? <MuscleDistribution lifts={data.lifts} /> : fallback}
          </StatsCard>
          <StatsCard title="Workout consistency" icon="calendar-outline"
            summary={!training ? 'Training calendar' : !training.goal ? 'Set your weekly goal'
              : streak ? streak + (streak === 1 ? ' week' : ' weeks') + ' in a row' : 'View your training calendar'}>
            {!data || trainingFailed ? fallback : data.goal === null
              ? <GoalSetup onSaved={reload} />
              : <Consistency days={data.days} goal={data.goal} />}
          </StatsCard>
          <StatsCard title="Cardio" icon="heart-outline" summary="Time, distance and pace">
            {training ? <CardioStats rows={training.workouts} /> : fallback}
          </StatsCard>
          <StatsCard title="Bodyweight tracking" icon="scale-outline" summary={weightSummary}>
            {failed ? (
              <>
                <Text style={{ color: colors.error }}>Could not load your weight history. Check your connection and database setup.</Text>
                <Action label="Retry" disabled={false} onPress={retry} />
              </>
            ) : !history ? (
              <ActivityIndicator accessibilityLabel="Loading weights" color={colors.accent} />
            ) : (
              <>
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
                {!!history.rows.length && (
                  <WeightHistory rows={history.rows} unit={unit} busy={busy} remove={async selected => {
                    reset()
                    try {
                      await removeWeights(selected)
                      if (selected.some(row => row.measured_on === date)) setEntry(null)
                      setNotice(selected.length === 1 ? 'Measurement deleted.' : selected.length + ' measurements deleted.')
                    } catch {
                      setError('Some deletions could not be confirmed. Check the refreshed history before trying again.')
                      retry()
                    }
                  }} />
                )}
                <WeightChart rows={history.rows} unit={unit} />
              </>
            )}
          </StatsCard>
        </View>
        <Link href="/history" className="min-h-[44px] py-3 text-base font-bold" style={{ color:colors.accent }}>Workout calendar & history ›</Link>
        <GoalSummary unit={history?.units ?? data?.unit} />
      </ScrollView>
    </SafeAreaView>
  )
}
