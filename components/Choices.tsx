import { MotionButton } from './Motion'
import { Text, View } from 'react-native'
import { useTheme } from '../lib/theme'

type Props<T extends string> = {
  label: string
  options: readonly T[]
  value: string | null
  onSelect: (option: T) => void
  disabled: boolean
}

export function Choices<T extends string>({ label, options, value, onSelect, disabled }: Props<T>) {
  const { colors } = useTheme()
  return (
    <View className="gap-2">
      <Text className="font-semibold" style={{ color: colors.text }}>{label}</Text>
      <View className="flex-row flex-wrap gap-2">
        {options.map(option => {
          const selected = value === option
          return (
            <MotionButton compact
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              disabled={disabled}
              onPress={() => onSelect(option)}
              className="min-h-[44px] min-w-[44px] max-w-full items-center justify-center py-2 rounded-xl border px-4"
              style={{
                backgroundColor: selected ? colors.accent : colors.card,
                borderColor: selected ? colors.accent : colors.border,
              }}
            >
              <Text className="text-center font-semibold" style={{ color: selected ? colors.onAccent : colors.text }}>
                {option}
              </Text>
            </MotionButton>
          )
        })}
      </View>
    </View>
  )
}
