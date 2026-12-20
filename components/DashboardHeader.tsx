import Ionicons from '@expo/vector-icons/Ionicons'
import { useEffect, useState } from 'react'
import { Text, View } from 'react-native'
import { homeGreeting } from '../lib/displayName'
import { useTheme } from '../lib/theme'

export function DashboardHeader({ stats = false, displayName }: { stats?: boolean; displayName?: string | null }) {
  const { colors } = useTheme()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])
  const hour = now.getHours()
  const icon = hour < 6 || hour >= 18 ? 'moon' : 'sunny'
  return (
    <View className="flex-row items-center gap-2">
      <View className="flex-1 gap-1">
        <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.accent }}>
          {now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
        </Text>
        <Text accessibilityRole="header" className="text-3xl font-bold tracking-tight" style={{ color: colors.text }}>
          {stats ? 'Stats' : homeGreeting(hour, displayName)}
        </Text>
      </View>
      <View className="h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: colors.accent + '18' }}>
        <Ionicons name={stats ? 'stats-chart' : icon} size={25} color={colors.accent} />
      </View>
    </View>
  )
}
