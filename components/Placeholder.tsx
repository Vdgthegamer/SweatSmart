import { useTheme } from '../lib/theme'
import { Text, View } from 'react-native'

export function Placeholder({ title }: { title: string }) {
  const { colors } = useTheme()
  return (
    <View style={{ backgroundColor: colors.background }} className="flex-1 items-center justify-center">
      <Text accessibilityRole="header" className="text-3xl font-bold" style={{ color: colors.text }}>{title}</Text>
    </View>
  )
}
