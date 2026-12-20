import { useTheme } from '../lib/theme'
import { Pressable, Text } from 'react-native'

type Props = {
  destructive?: boolean
  label: string
  disabled: boolean
  onPress: () => void
}

export function Action({ label, disabled, onPress, destructive }: Props) {
  const { colors } = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={{ backgroundColor: destructive ? colors.danger : colors.accent }}
      onPress={onPress}
      className="min-h-[48px] items-center justify-center rounded-xl p-4 active:scale-95 active:opacity-80 disabled:opacity-50"
    >
      <Text className="max-w-full text-center text-base font-semibold" style={{ color: destructive ? colors.onDanger : colors.onAccent }}>{label}</Text>
    </Pressable>
  )
}
