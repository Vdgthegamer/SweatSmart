import Ionicons from '@expo/vector-icons/Ionicons'
import { WorkoutSummary } from '../components/WorkoutSummary'
import { StorageWarning, WorkoutLoading } from '../components/StorageWarning'
import { Redirect, useRouter } from 'expo-router'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { WorkoutEditor } from '../components/WorkoutEditor'
import { useActiveWorkout } from '../lib/activeWorkout'
import { useTheme } from '../lib/theme'

export default function Workout() {
  const { draft, saved, intro } = useActiveWorkout()
  const { colors } = useTheme()
  const router = useRouter()
  if (saved) return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StorageWarning />
      <WorkoutSummary draft={saved} />
    </SafeAreaView>
  )
  if (draft === undefined) return <WorkoutLoading />
  if (!draft) return <Redirect href="/" />

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StorageWarning />
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-5 px-5 pb-8">
        <Pressable accessibilityRole="button" className="min-h-[44px] self-start justify-center py-3" onPress={() => router.back()}>
          <Text className="font-semibold" style={{ color: colors.accent }}>‹ Home</Text>
        </Pressable>
        <Text accessibilityRole="header" className="text-3xl font-bold" style={{ color: colors.text }}>
          {draft.type}
        </Text>
        <Text style={{ color: colors.muted }}>{draft.date} · {draft.unit}</Text>
        {!!intro && !draft.blocks.length && !!draft.plan?.length && (
          <View className="flex-row items-start gap-3 rounded-2xl p-4" style={{ backgroundColor: colors.accent + '15' }}>
            <Ionicons name="sparkles" size={20} color={colors.accent} />
            <Text className="flex-1 text-base font-medium leading-6" style={{ color: colors.text }}>{intro}</Text>
          </View>
        )}
        <WorkoutEditor draft={draft} />
      </ScrollView>
    </SafeAreaView>
  )
}
