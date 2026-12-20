import { StyleSheet, Text, View } from 'react-native'
import Animated, { FadeInDown, ZoomIn, useAnimatedStyle } from 'react-native-reanimated'
import { AchievementBadge } from './AchievementBadge'
import { Burst, useProgress } from './Celebration'
import type { Badge } from '../lib/achievements'
import { badgeColors, useTheme } from '../lib/theme'

export function BadgeReveal({ badge }: { badge: Badge }) {
  const { colors } = useTheme()
  const legendary = badge.tier === 'Legendary'
  const gold = badge.tier === 'Gold' || legendary
  const silver = badge.tier === 'Silver' || badge.tier === 'Diamond'
  const spin = useProgress(480)
  const unfold = useProgress(400, 220)
  const crown = useProgress(320, 610)
  const gleam = useProgress(520, 500)
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: (spin.get() - 1) * 330 + 'deg' }],
  }))
  const wings = useAnimatedStyle(() => ({ transform: [{ scaleX: 0.28 + 0.72 * unfold.get() }] }))
  const drop = useAnimatedStyle(() => ({
    opacity: crown.get(), transform: [{ translateY: -48 * (1 - crown.get()) ** 2 }],
  }))
  const shine = useAnimatedStyle(() => ({
    opacity: Math.sin(Math.PI * gleam.get()) * 0.75,
    transform: [{ translateX: gleam.get() * 210 - 50 }, { rotate: '20deg' }],
  }))

  return (
    <View className="w-full items-center gap-2">
      <View className="h-48 w-full items-center justify-center">
        {legendary && <Burst kind="confetti" delay={250} />}
        {!silver && <Burst kind={gold ? 'rays' : 'sparkles'} delay={gold ? 490 : 100} />}
        <Animated.View entering={ZoomIn.springify().damping(gold ? 8 : 12)}>
          <Animated.View style={silver || legendary ? turn : undefined}>
            {gold && <Animated.View style={[StyleSheet.absoluteFill, wings]}>
              <AchievementBadge {...badge} size={150} layer="wings" />
            </Animated.View>}
            <AchievementBadge {...badge} size={150} layer={gold ? 'face' : 'all'} />
            {gold && <Animated.View style={[StyleSheet.absoluteFill, drop]}>
              <AchievementBadge {...badge} size={150} layer="crown" />
            </Animated.View>}
            {silver && (
              <View style={[StyleSheet.absoluteFill, { overflow: 'hidden', borderRadius: 75 }]}>
                <Animated.View style={[{ width: 22, height: 150, backgroundColor: badgeColors.shine }, shine]} />
              </View>
            )}
          </Animated.View>
        </Animated.View>
      </View>
      <Animated.View entering={FadeInDown.delay(300)}>
        <Text className="text-center text-xs font-bold uppercase tracking-widest" style={{ color: colors.accent }}>
          {badge.tier} achievement unlocked
        </Text>
        <Text className="text-center text-2xl font-bold" style={{ color: colors.text }}>{badge.title}</Text>
      </Animated.View>
    </View>
  )
}
