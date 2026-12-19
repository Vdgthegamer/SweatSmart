import { type ComponentRef, useRef, useState } from 'react'
import { ActivityIndicator, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Action } from '../../components/Action'
import { Section } from '../../components/Section'
import { WorkoutEditor } from '../../components/WorkoutEditor'
import { useAuth } from '../../lib/auth'
import { useTheme } from '../../lib/theme'
import { useWorkoutHome } from '../../lib/useWorkoutHome'

export default function Home() {
  const { session } = useAuth()
  return session ? <WorkoutHome key={session.user.id} userId={session.user.id} /> : null
}

function WorkoutHome({ userId }: { userId: string }) {
  const { colors } = useTheme()
  const { data, error, reload } = useWorkoutHome(userId)
  const [active, setActive] = useState(false)
  const [message, setMessage] = useState('')
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null)

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView ref={scroll} automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-5 px-5 py-6">
        <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.accent }}>SweatSmart</Text>
        <Text accessibilityRole="header" className="text-3xl font-bold" style={{ color: colors.text }}>
          {active ? 'Log workout' : 'Home'}
        </Text>
        {!!message && <Text accessibilityRole="alert" style={{ color: colors.accent }}>{message}</Text>}
        {active && data ? (
          <WorkoutEditor unit={data.units} exercises={data.exercises} onExit={result => {
            setActive(false)
            setMessage(result)
            scroll.current?.scrollTo({ y: 0, animated: false })
            reload()
          }} />
        ) : error || (data && !data.exercises.length) ? (
          <Section title="Workout setup">
            <Text style={{ color: colors.error }}>{error || 'No exercises available. Run 004_workout_logging.sql in the Supabase SQL Editor to add the starter library.'}</Text>
            <Action label="Retry" disabled={false} onPress={reload} />
          </Section>
        ) : !data ? (
          <ActivityIndicator accessibilityLabel="Loading workouts" color={colors.accent} />
        ) : (
          <>
            <Section title="Training">
              <Text className="text-lg font-bold" style={{ color: colors.text }}>
                {data.split_type || 'New workout'} · {data.units}
              </Text>
              <Action label="Start workout" disabled={false} onPress={() => {
                setMessage('')
                setActive(true)
              }} />
            </Section>
            <Section title="Recent workouts">
              {!data.recent.length && <Text style={{ color: colors.muted }}>Your first saved workout will appear here.</Text>}
              {data.recent.map(workout => (
                <View key={workout.id} className="flex-row items-center justify-between">
                  <View className="gap-1">
                    <Text className="text-base font-semibold" style={{ color: colors.text }}>{workout.day_type}</Text>
                    <Text style={{ color: colors.muted }}>{workout.performed_on}</Text>
                  </View>
                  <Text style={{ color: colors.muted }}>{workout.sets[0].count} {workout.sets[0].count === 1 ? 'set' : 'sets'}</Text>
                </View>
              ))}
            </Section>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
