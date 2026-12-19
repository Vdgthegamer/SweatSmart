import { DeleteButton } from '../../components/DeleteButton'
import { workoutOptions } from '../../lib/workout'
import { StorageWarning } from '../../components/StorageWarning'
import { useRouter } from 'expo-router'
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native'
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
  const { data, error, reload, deleting, removeWorkout } = useWorkoutHome(userId)
  const { draft, message, setMessage, discard, saving, storageError } = useActiveWorkout()
  const router = useRouter()

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-5 px-5 py-6">
        <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.accent }}>SweatSmart</Text>
        <Text accessibilityRole="header" className="text-3xl font-bold" style={{ color: colors.text }}>
          Home
        </Text>
        {!!message && <Text accessibilityRole="alert" style={{ color: colors.accent }}>{message}</Text>}
        <StorageWarning />
        {draft === undefined ? (
          !storageError && <ActivityIndicator accessibilityLabel="Checking for unfinished workouts" color={colors.accent} />
        ) : draft ? (
          <Section title="Resume workout">
            <Text style={{ color: colors.text }}>{draft.type} · {draft.date}</Text>
            <Text style={{ color: colors.muted }}>{workoutOptions(draft).active?.exercise.name ?? 'Workout overview'}</Text>
            <Action label={saving ? 'Saving…' : 'Resume'} disabled={saving}
              onPress={() => router.push(workoutOptions(draft).active ? '/exercise' : '/workout')} />
            <Action label="Discard" destructive disabled={saving} onPress={discard} />
          </Section>
        ) : error || (data && !data.exercises.length) ? (
          <Section title="Workout setup">
            <Text style={{ color: colors.error }}>{error || 'No exercises available. Run 004_workout_logging.sql in the Supabase SQL Editor to add the starter library.'}</Text>
            <Action label="Retry" disabled={false} onPress={reload} />
          </Section>
        ) : !data ? (
          <ActivityIndicator accessibilityLabel="Loading workouts" color={colors.accent} />
        ) : (
          <>
            <WorkoutSetup restSeconds={data.rest_seconds} key={data.split_type} exercises={data.exercises} split_type={data.split_type} units={data.units} />
            <Section title="Recent workouts">
              {!data.recent.length && <Text style={{ color: colors.muted }}>Your first saved workout will appear here.</Text>}
              {data.recent.map(workout => {
                const count = workout.sets.length
                const summary = count + (count === 1 ? ' set' : ' sets')
                const ids = new Set(workout.sets.map(set => set.exercise_id))
                const names = data.exercises.filter(e => ids.has(e.id)).map(e => e.name).join(', ')
                return (
                  <View key={workout.id} className="flex-row items-center gap-2">
                    <View className="flex-1 gap-1">
                      <Text className="text-base font-semibold" style={{ color: colors.text }}>{workout.day_type}</Text>
                      <Text style={{ color: colors.muted }}>{workout.performed_on} · {summary}</Text>
                      {!!names && <Text numberOfLines={1} style={{ color: colors.muted }}>{names}</Text>}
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
            </Section>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
