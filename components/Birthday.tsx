import { Pressable, Text, View } from 'react-native'
import { useTheme } from '../lib/theme'
import { DateField } from './DateField'

export function Birthday({ value, disabled, onChange }: {
  value: string | null; disabled: boolean; onChange: (date: string | null) => void
}) {
  const { colors } = useTheme()
  return (
    <View>
      <DateField label="Birthday" value={value} disabled={disabled} onChange={onChange} />
      {value ? <Pressable disabled={disabled} accessibilityRole="button" className="min-h-[44px] justify-center" onPress={() => onChange(null)}>
        <Text style={{ color: colors.accent }}>Clear birthday</Text>
      </Pressable> : <Text style={{ color: colors.muted }}>Optional · Used for birthday achievements.</Text>}
    </View>
  )
}
