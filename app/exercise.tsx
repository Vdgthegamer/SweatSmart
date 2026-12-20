import { StorageWarning, WorkoutLoading } from '../components/StorageWarning'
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
  const resting = !!active && draft?.restUntil != null
  useEffect(() => {
    if (resting) router.navigate('/rest')
  }, [resting, router])
  useEffect(() => {
    if (draft !== undefined && !active) router.dismissTo(draft ? '/workout' : '/')
  }, [active, draft, router])
  if (!draft || !active) return <WorkoutLoading />

  function change(next: Block, completed = false) {
    if (!draft) return
    update(next.sets.length
      ? draft.blocks.map(block => block === active ? next : block)
      : draft.blocks.filter(block => block !== active), completed)
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StorageWarning />
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-5 px-5 pb-8">
        <Pressable accessibilityRole="button" className="min-h-[44px] self-start justify-center py-3" onPress={() => router.dismissTo('/workout')}>
          <Text className="font-semibold" style={{ color: colors.accent }}>‹ {draft.type} workout</Text>
        </Pressable>
        <Text style={{ color: colors.muted }}>Use 0 {draft.unit} for exercises without added weight.</Text>
        <ExerciseBlock key={active.exercise.id} block={active} unit={draft.unit} date={draft.date}
          onChange={change} onFinish={() => change({ ...active, finished: true })} />
      </ScrollView>
    </SafeAreaView>
  )
}
