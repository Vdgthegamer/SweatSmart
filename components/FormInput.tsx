import { Text, TextInput, View, type TextInputProps } from 'react-native'
import { useTheme } from '../lib/theme'

export function FormInput({ label, ...props }: TextInputProps & { label: string }) {
  const { colors, dark } = useTheme()
  return (
    <View className="max-w-full grow gap-1">
      <Text style={{ color: colors.muted }}>{label}</Text>
      <TextInput {...props} accessibilityLabel={label} keyboardAppearance={dark ? 'dark' : 'light'}
        className="min-h-[44px] rounded-xl border px-3 text-base"
        style={{ color: colors.text, backgroundColor: colors.background, borderColor: colors.border }} />
    </View>
  )
}
