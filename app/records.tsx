import Ionicons from '@expo/vector-icons/Ionicons'
import { useRouter } from 'expo-router'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Action } from '../components/Action'
import { PersonalRecords } from '../components/PersonalRecords'
import { useAuth } from '../lib/auth'
import { useTheme } from '../lib/theme'
import { useTraining } from '../lib/useTraining'

export default function Records() {
  const { session } = useAuth()
  return session ? <RecordsScreen key={session.user.id} userId={session.user.id} /> : null
}

function RecordsScreen({ userId }: { userId: string }) {
  const { colors } = useTheme()
  const router = useRouter()
  const { data, failed, retry } = useTraining(userId)
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View className="px-5 pb-4">
        <Pressable accessibilityRole="button" accessibilityLabel="Back to Stats" onPress={() => router.dismissTo('/stats')}
          className="min-h-[44px] flex-row items-center gap-1 self-start">
          <Ionicons name="chevron-back" size={20} color={colors.accent} />
          <Text className="text-base font-semibold" style={{ color: colors.accent }}>Stats</Text>
        </Pressable>
        <Text accessibilityRole="header" className="text-3xl font-bold" style={{ color: colors.text }}>Personal records</Text>
      </View>
      {failed ? (
        <View className="gap-4 px-5">
          <Text accessibilityRole="alert" style={{ color: colors.error }}>Could not load your records.</Text>
          <Action label="Retry" disabled={false} onPress={retry} />
        </View>
      ) : !data ? (
        <ActivityIndicator accessibilityLabel="Loading records" color={colors.accent} />
      ) : <PersonalRecords lifts={data.lifts} unit={data.unit} />}
    </SafeAreaView>
  )
}
