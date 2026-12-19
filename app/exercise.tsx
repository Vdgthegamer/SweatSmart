import { WorkoutTimers } from '../components/WorkoutTimers'
import { useEffect } from 'react'
import { useRouter } from 'expo-router'
import { Pressable, ScrollView, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ExerciseBlock } from '../components/ExerciseBlock'
import { useActiveWorkout } from '../lib/activeWorkout'
import { useTheme } from '../lib/theme'
import { workoutOptions, type Block } from '../lib/workout'

export default function Exercise() {
  const { draft, update } = useActiveWorkout()
  const { colors } = useTheme()
  const router = useRouter()
  const active = draft && workoutOptions(draft).active
  useEffect(() => {
    if (!active) router.dismissTo(draft ? '/workout' : '/')
  }, [active, draft, router])
  if (!draft || !active) return null

  function change(next: Block, completed = false) {
    if (!draft) return
    update(next.sets.length
      ? draft.blocks.map(block => block === active ? next : block)
      : draft.blocks.filter(block => block !== active), completed)
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <WorkoutTimers key={draft.restUntil ?? 0} />
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-5 px-5 pb-8">
        <Pressable accessibilityRole="button" className="self-start py-3" onPress={() => router.dismissTo('/workout')}>
          <Text className="font-semibold" style={{ color: colors.accent }}>‹ {draft.type} workout</Text>
        </Pressable>
        <Text style={{ color: colors.muted }}>Use 0 {draft.unit} for exercises without added weight.</Text>
        <ExerciseBlock key={active.exercise.id} block={active} unit={draft.unit} date={draft.date}
          onChange={change} onFinish={() => change({ ...active, finished: true })} />
      </ScrollView>
    </SafeAreaView>
  )
}
