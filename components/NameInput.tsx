import { View } from 'react-native'
import { nameLimit } from '../lib/displayName'
import { useTheme } from '../lib/theme'
import { FormInput } from './FormInput'

export function NameInput({ label, value, disabled, onChange }: {
  label: string; value: string | null; disabled: boolean; onChange: (name: string) => void
}) {
  const { colors } = useTheme()
  return (
    <View>
      <FormInput label={label} value={value ?? ''} onChangeText={onChange} editable={!disabled}
        placeholder="First name or nickname" placeholderTextColor={colors.muted}
        autoCapitalize="words" autoCorrect={false} autoComplete="nickname" maxLength={nameLimit} />
    </View>
  )
}
