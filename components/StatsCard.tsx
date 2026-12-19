import Ionicons from '@expo/vector-icons/Ionicons'
import { useState, type ComponentProps, type ReactNode } from 'react'
import { Keyboard, Pressable, Text, View } from 'react-native'
import { useTheme } from '../lib/theme'

type Props = {
  title: string
  icon: ComponentProps<typeof Ionicons>['name']
  children: ReactNode
}

export function StatsCard({ title, icon, children }: Props) {
  const { colors } = useTheme()
  const [expanded, setExpanded] = useState(false)
  return (
    <View className="rounded-2xl border px-4" style={{ backgroundColor: colors.card, borderColor: colors.border }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
        onPress={() => {
          Keyboard.dismiss()
          setExpanded(open => !open)
        }}
        className="flex-row items-center gap-3 py-5">
        <Ionicons name={icon} size={24} color={colors.accent} />
        <Text className="flex-1 text-lg font-bold" style={{ color: colors.text }}>{title}</Text>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={colors.muted} />
      </Pressable>
      <View className="gap-4 pb-4" style={{ display: expanded ? 'flex' : 'none' }}>
        {children}
      </View>
    </View>
  )
}
