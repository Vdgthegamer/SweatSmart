import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import { useTheme } from '../lib/theme'

export function Section({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useTheme()
  return (
    <View className="gap-2">
      <Text accessibilityRole="header" className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.muted }}>
        {title}
      </Text>
      <View className="gap-4 rounded-2xl border p-4" style={{ backgroundColor: colors.card, borderColor: colors.border }}>
        {children}
      </View>
    </View>
  )
}
