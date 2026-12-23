import { SyncStatus } from '../../components/SyncStatus'
import { workoutText } from '../../lib/activities'
import { WeeklySchedule } from '../../components/WeeklySchedule'
import { useRoutineSchedule } from '../../lib/useRoutineSchedule'
import { Ready } from '../../components/Ready'
import { GoalSummary } from '../../components/GoalSummary'
import { Routines } from '../../components/Routines'
import Ionicons from '@expo/vector-icons/Ionicons'
import { DashboardHeader } from '../../components/DashboardHeader'
import { TrainingBanner } from '../../components/TrainingBanner'
import { localDate } from '../../lib/dates'
import { DeleteButton } from '../../components/DeleteButton'
import { workoutOptions } from '../../lib/workout'
import { StorageWarning } from '../../components/StorageWarning'
import { Link, useRouter } from 'expo-router'
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Action } from '../../components/Action'
import { Section } from '../../components/Section'
import { WorkoutSetup } from '../../components/WorkoutSetup'
import { useActiveWorkout } from '../../lib/activeWorkout'
import { useAuth } from '../../lib/auth'
import { useTheme } from '../../lib/theme'
import { useWorkoutHome } from '../../lib/useWorkoutHome'

export default function Home() {
  const { session } = useAuth()
  return session ? <WorkoutHome key={session.user.id} userId={session.user.id} /> : null
}

function WorkoutHome({ userId }: { userId: string }) {
  const { colors } = useTheme()
  const { data, error, cached, reload, deleting, removeWorkout } = useWorkoutHome(userId)
  const { draft, message, setMessage, discard, saving, storageError } = useActiveWorkout()
  const router = useRouter()
  const schedule = useRoutineSchedule(userId)

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-5 px-5 py-6">
        <DashboardHeader displayName={data?.display_name} />
        {!!message && <Text accessibilityRole="alert" style={{ color: colors.accent }}>{message}</Text>}
        <SyncStatus />
        <StorageWarning />
        {draft === undefined ? (
          !storageError && <ActivityIndicator accessibilityLabel="Checking for unfinished workouts" color={colors.accent} />
        ) : draft ? (
          <View>
            <TrainingBanner resume saving={saving} title={draft.type}
              detail={[draft.date, workoutOptions(draft).active?.exercise.name].filter(Boolean).join(' · ')}
              onPress={() => router.push(workoutOptions(draft).active ? '/exercise' : '/workout')} />
            <Pressable accessibilityRole="button" className="min-h-[44px] items-center justify-center"
              disabled={saving} onPress={discard}>
              <Text className="font-semibold" style={{ color: colors.error }}>Discard workout</Text>
            </Pressable>
          </View>
        ) : cached && data?.exercises.length ? (
          <>
            <Section title="Offline workouts">
              <Text style={{color:colors.muted}}>Using your last saved exercise library and preferences. You can still log sets and activities.</Text>
              <Action label="Reconnect" disabled={false} onPress={reload} />
            </Section>
            <WorkoutSetup restSeconds={data.rest_seconds} exercises={data.exercises} split_type={data.split_type} units={data.units} />
          </>
        ) : error || (data && !data.exercises.length) ? (
          <Section title="Workout setup">
            <Text style={{ color: colors.error }}>{error || 'The exercise library is empty. Try again after exercises have been added.'}</Text>
            <Action label="Retry" disabled={false} onPress={reload} />
          </Section>
        ) : !data ? (
          <ActivityIndicator accessibilityLabel="Loading workouts" color={colors.accent} />
        ) : (
          <>
            <WorkoutSetup restSeconds={data.rest_seconds} key={data.split_type} exercises={data.exercises} split_type={data.split_type} units={data.units} />
            <Shortcuts />
            <WeeklySchedule schedule={schedule} exercises={data.exercises} split={data.split_type}
              onStart={routine => schedule.launch(routine, data)} />
            <GoalSummary unit={data.units} />
            <Ready key={data.recent.map(w => w.id).join()} userId={userId} exercises={data.exercises} split={data.split_type} />
            <Routines {...data} rows={schedule.rows} failed={schedule.failed} reload={schedule.reload}
              onStart={routine => schedule.launch(routine, data)} />
            <View className="gap-3">
              <View className="flex-row flex-wrap items-center justify-between">
                <Text accessibilityRole="header" className="text-xl font-bold" style={{ color: colors.text }}>Recent workouts</Text>
                <Link href="/history" className="min-h-12 py-3 font-bold" style={{color:colors.accent}}>All history ›</Link>
              </View>
              <View className="rounded-3xl border pl-4 pr-1" style={{ backgroundColor: colors.card, borderColor: colors.border }}>
                {!data.recent.length && (
                  <View className="items-center gap-2 py-7 pl-1 pr-4">
                    <Ionicons name="barbell-outline" size={36} color={colors.accent} />
                    <Text className="text-base font-semibold" style={{ color: colors.text }}>Your first session awaits</Text>
                    <Text className="text-center" style={{ color: colors.muted }}>Save a workout to see your history here.</Text>
                  </View>
                )}
                {data.recent.map((workout, index) => {
                  const date = localDate(workout.performed_on)
                  const count = workout.sets.length
                  const summary = workoutText(count, workout.activities)
                  const ids = new Set(workout.sets.map(set => set.exercise_id))
                  const names = data.exercises.filter(e => ids.has(e.id)).map(e => e.name).concat(workout.activities.map(a => a.name)).join(', ')
                  return (
                    <View key={workout.id} className="flex-row items-center gap-3 py-4"
                      style={{ borderTopWidth: index ? 1 : 0, borderColor: colors.border }}>
                      <View accessibilityLabel={workout.performed_on} className="min-w-14 items-center rounded-2xl px-2 py-2"
                        style={{ backgroundColor: colors.accent + '14' }}>
                        <Text className="text-xs font-bold uppercase" style={{ color: colors.accent }}>
                          {date.toLocaleDateString('en-US', { month: 'short' })}
                        </Text>
                        <Text className="text-xl font-bold" style={{ color: colors.text }}>{date.getDate()}</Text>
                      </View>
                      <View className="flex-1 gap-1">
                        <Text className="text-base font-semibold" style={{ color: colors.text }}>{workout.day_type}</Text>
                        <Text style={{ color: colors.muted }}>
                          {date.getFullYear() !== new Date().getFullYear() ? date.getFullYear() + ' · ' : ''}
                          {summary}
                        </Text>
                        {!!names && <Text numberOfLines={2} style={{ color: colors.muted }}>{names}</Text>}
                      </View>
                      <DeleteButton iconOnly label="Delete workout" disabled={deleting}
                        description={`This will delete the ${workout.day_type} workout on ${workout.performed_on} and its ${summary}.
${names}`}
                        onConfirm={async () => {
                          setMessage('')
                          try {
                            await removeWorkout(workout.id)
                            setMessage('Workout deleted.')
                          } catch {
                            Alert.alert('Could not confirm deletion', 'Refresh your workouts before trying again.')
                            reload()
                          }
                        }} />
                    </View>
                  )
                })}
              </View>
            </View>
          </>
        )}
        {(!!draft || cached || !!error || data?.exercises.length === 0) && <Shortcuts />}
      </ScrollView>
    </SafeAreaView>
  )
}

function Shortcuts() {
  const {colors} = useTheme()
  return (
    <View className="flex-row flex-wrap gap-2">
      <Link href="/recap" asChild>
        <Pressable accessibilityRole="link" className="min-h-14 min-w-36 flex-1 flex-row items-center gap-2 rounded-2xl px-3 py-3" style={{backgroundColor:colors.accent+'18'}}>
          <Ionicons name="sparkles" size={20} color={colors.accent} />
          <Text className="flex-1 font-bold" style={{color:colors.text}}>Weekly recap</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.accent} />
        </Pressable>
      </Link>
      <Link href="/history" asChild>
        <Pressable accessibilityRole="link" accessibilityLabel="Workout calendar and history" className="min-h-14 min-w-36 flex-1 flex-row items-center gap-2 rounded-2xl px-3 py-3" style={{backgroundColor:colors.support+'18'}}>
          <Ionicons name="calendar-outline" size={20} color={colors.support} />
          <Text className="flex-1 font-bold" style={{color:colors.text}}>Calendar</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.support} />
        </Pressable>
      </Link>
    </View>
  )
}
