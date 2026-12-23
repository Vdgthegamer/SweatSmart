import { useEffect, useState } from 'react'
import { Text, View } from 'react-native'
import { cleanName, homeGreeting } from '../lib/displayName'
import { useTheme } from '../lib/theme'
import { Display, Mark } from './Brand'

export function DashboardHeader({ displayName }: { displayName?: string | null }) {
  const { colors } = useTheme()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])
  const name = cleanName(displayName)
  const greeting = homeGreeting(now.getHours(), name)
  return <View className="gap-3">
    <View className="flex-row flex-wrap items-center justify-between gap-2">
      <View className="flex-row items-center gap-1.5">
        <Mark color={colors.accent} size={26} />
        <Display size={23} style={{color:colors.text}}>SweatSmart</Display>
      </View>
      <Text className="text-xs font-bold uppercase tracking-wider" style={{color:colors.muted}}>
        {now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
      </Text>
    </View>
    <Text accessibilityRole="header" className="text-2xl font-bold tracking-tight" style={{color:colors.text}}>
      {name ? greeting.slice(0, -name.length - 1) : greeting}
      {name && <Text style={{color:colors.accent}}>{name}!</Text>}
    </Text>
  </View>
}
