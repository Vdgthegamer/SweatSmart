import { Text } from 'react-native'
import { useActiveWorkout } from '../lib/activeWorkout'
import { useTheme } from '../lib/theme'

export function StorageWarning() {
  const { storageError, retryStorage } = useActiveWorkout()
  const { colors } = useTheme()
  if (!storageError) return null
  return (
    <Text accessibilityRole="button" onPress={retryStorage} className="p-3" style={{ color: colors.error }}>
      {storageError} Tap to retry.
    </Text>
  )
}
