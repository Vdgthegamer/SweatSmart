import { SafeAreaView } from 'react-native-safe-area-context'
import { ActivityIndicator, Text } from 'react-native'
import { useActiveWorkout } from '../lib/activeWorkout'
import { useTheme } from '../lib/theme'

export function StorageWarning() {
  const { storageError, retryStorage } = useActiveWorkout()
  const { colors } = useTheme()
  if (!storageError) return null
  return (
    <Text accessibilityRole="button" onPress={retryStorage} className="min-h-[44px] p-3" style={{ color: colors.error }}>
      {storageError} Tap to retry.
    </Text>
  )
}

export function WorkoutLoading() {
  const { storageError } = useActiveWorkout()
  const { colors } = useTheme()
  return (
    <SafeAreaView style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.background }}>
      {storageError ? <StorageWarning /> : <ActivityIndicator accessibilityLabel="Restoring workout" color={colors.accent} />}
    </SafeAreaView>
  )
}
