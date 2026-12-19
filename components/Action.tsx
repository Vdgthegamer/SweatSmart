import { useTheme } from '../lib/theme'
import { Pressable, Text } from 'react-native'

type Props = {
  secondary?: boolean
  label: string
  disabled: boolean
  onPress: () => void
}

export function Action({ label, disabled, onPress, secondary }: Props) {
  const { colors } = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={{ backgroundColor: secondary ? colors.card : colors.accent }}
      onPress={onPress}
      className="items-center rounded-xl p-4 active:opacity-80 disabled:opacity-50"
    >
      <Text className="text-base font-semibold" style={{ color: secondary ? colors.error : colors.onAccent }}>{label}</Text>
    </Pressable>
  )
}
