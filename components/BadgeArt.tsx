import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import Ionicons from '@expo/vector-icons/Ionicons'
import type { Badge } from '../lib/achievements'
import { badgeColors, useTheme } from '../lib/theme'
import { AchievementBadge } from './AchievementBadge'

export function BadgeArt({ badge, size = 84 }: { badge: Badge; size?: number }) {
  const { colors } = useTheme()
  if (badge.secret && !badge.earned) return (
    <View className="items-center justify-center" style={{ width:size, height:size }}>
      <Ionicons name="shield" size={size * 0.85} color={colors.border} />
      <View style={StyleSheet.absoluteFill} className="items-center justify-center">
        <Ionicons name="help" size={size / 2} color={colors.muted} />
      </View>
    </View>
  )
  return (
    <View style={{width:size, height:size, justifyContent:'center'}}>
      <AchievementBadge {...badge} size={size} />
      {!!badge.earned && (badge.tier === 'Diamond' || badge.tier === 'Legendary') &&
        <Glow size={size} aura={badge.tier === 'Legendary'} />}
    </View>
  )
}

function Glow({ size, aura }: { size:number; aura:boolean }) {
  const t = useSharedValue(0)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!reduced) t.set(withRepeat(withTiming(1, { duration: aura ? 1400 : 2300 }), -1, aura))
    return () => cancelAnimation(t)
  }, [aura, reduced, t])
  const style = useAnimatedStyle(() => aura
    ? { opacity: 0.12 + 0.48*t.get(), transform: [{ scale: 0.86 + 0.14*t.get() }] }
    : { opacity: Math.sin(Math.PI*t.get())*0.64, transform: [{translateX: (t.get()*1.5-0.25)*size}, {rotate:'22deg'}] })
  if (reduced) return null
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, {overflow:'hidden', borderRadius:size/2}]}>
    <Animated.View style={[aura ? {height:size, borderWidth:4, borderRadius:size/2, borderColor:badgeColors.metals.Legendary[1]}
      : {height:size, width:size/7, backgroundColor:badgeColors.shine}, style]} />
  </View>
}
