import DateTimePicker from '@react-native-community/datetimepicker'
import { useState } from 'react'
import { Platform, Pressable, Text, View } from 'react-native'
import { dayKey, localDate } from '../lib/dates'
import { useTheme } from '../lib/theme'

type Props = {
  label: string
  value: string | null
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
        <Text className="font-semibold" style={{ color: colors.accent }}>{value ?? 'Choose date'} ▾</Text>
      </Pressable>
      {open && (
        <DateTimePicker
          mode="date"
          themeVariant={dark ? 'dark' : 'light'}
          display={Platform.OS === 'ios' ? (label === 'Birthday' ? 'spinner' : 'inline') : 'default'}
          value={localDate(value ?? dayKey(new Date()))}
          maximumDate={allowFuture ? undefined : localDate(dayKey(new Date()))}
          onDismiss={() => setOpen(false)}
          onValueChange={(_, date) => {
            if (Platform.OS !== 'ios' || label !== 'Birthday') setOpen(false)
            onChange(dayKey(date))
          }}
        />
      )}
    </View>
  )
}
