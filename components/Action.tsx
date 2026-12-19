import { Pressable, Text } from 'react-native'

type Props = {
  label: string
  disabled: boolean
  onPress: () => void
}

export function Action({ label, disabled, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      className="items-center rounded-xl bg-teal-800 p-4 active:bg-teal-950 disabled:opacity-50"
    >
      <Text className="text-base font-semibold text-white">{label}</Text>
    </Pressable>
  )
}
