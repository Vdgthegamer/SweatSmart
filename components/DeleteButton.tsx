import Ionicons from '@expo/vector-icons/Ionicons'
import { Alert, Keyboard, Pressable, Text } from 'react-native'
import { useTheme } from '../lib/theme'

type Props = {
  label: string
  description: string
  disabled: boolean
  onConfirm: () => void
  iconOnly?: boolean
}

export function DeleteButton({ label, description, disabled, onConfirm, iconOnly }: Props) {
  const { colors } = useTheme()

  function confirm() {
    Keyboard.dismiss()
    Alert.alert(label + '?', description + '\n\nDeletion is permanent and cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete permanently', style: 'destructive', onPress: onConfirm },
    ])
  }

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label + '. ' + description}
      disabled={disabled} onPress={confirm}
      className="min-h-[44px] min-w-[44px] flex-row items-center justify-center gap-2 disabled:opacity-40">
      <Ionicons name="trash-outline" size={20} color={colors.error} />
      {!iconOnly && <Text className="font-semibold" style={{ color: colors.error }}>{label}</Text>}
    </Pressable>
  )
}
