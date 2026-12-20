import DateTimePicker from '@react-native-community/datetimepicker'
import { useState } from 'react'
import { Platform, Pressable, Text, View } from 'react-native'
import { dayKey, localDate } from '../lib/dates'
import { useTheme } from '../lib/theme'

type Props = {
  label: string
  value: string
  onChange: (key: string) => void
  disabled?: boolean
  allowFuture?: boolean
}

export function DateField({ label, value, onChange, disabled, allowFuture }: Props) {
  const [open, setOpen] = useState(false)
  const { colors, dark } = useTheme()
  return (
    <View>
      <Pressable accessibilityRole="button" disabled={disabled} onPress={() => setOpen(!open)}
        className="min-h-[44px] flex-row flex-wrap items-center justify-between gap-2 py-3">
        <Text style={{ color: colors.text }}>{label}</Text>
        <Text className="font-semibold" style={{ color: colors.accent }}>{value} ▾</Text>
      </Pressable>
      {open && (
        <DateTimePicker
          mode="date"
          themeVariant={dark ? 'dark' : 'light'}
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          value={localDate(value)}
          maximumDate={allowFuture ? undefined : localDate(dayKey(new Date()))}
          onDismiss={() => setOpen(false)}
          onValueChange={(_, date) => {
            setOpen(false)
            onChange(dayKey(date))
          }}
        />
      )}
    </View>
  )
}
