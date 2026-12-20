import { Pressable, Switch, View } from 'react-native'
import { useTheme } from '../lib/theme'

export function Toggle({ label, value, disabled, onChange }: {
  label: string; value: boolean; disabled: boolean; onChange: (next: boolean) => void
}) {
  const { colors } = useTheme()
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={label} disabled={disabled}
      accessibilityState={{ checked:value, disabled }} onPress={() => onChange(!value)}
      className="min-h-[44px] min-w-[48px] items-center justify-center">
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Switch value={value} disabled={disabled} accessible={false}
          trackColor={{ false:colors.border, true:colors.accent }} thumbColor={colors.onAccent} />
      </View>
    </Pressable>
  )
}
