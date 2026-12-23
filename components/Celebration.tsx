import { useEffect, useState } from 'react'
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import Animated, {
  Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue,
} from 'react-native-reanimated'
import { badgeColors, useTheme } from '../lib/theme'

export function useProgress(duration: number, delay = 0) {
  const progress = useSharedValue(0)
  useEffect(() => {
    progress.set(withDelay(delay, withTiming(1, { duration, easing: Easing.linear })))
  }, [progress, duration, delay])
  return progress
}

type Effect = 'confetti' | 'sparkles' | 'rays'
type ParticleProps = {
  progress: SharedValue<number>
  kind: Effect
  index: number
  width: number
  height: number
  color: string
}

function Particle({ progress, kind, index, width, height, color }: ParticleProps) {
  const side = index % 2 ? 1 : -1
  const angle = index * Math.PI / 8
  const seed = ((index * 47) % 101) / 101
  const confetti = kind === 'confetti'
  const rays = kind === 'rays'
  const motion = useAnimatedStyle(() => {
    const t = Math.max(0, (progress.get() - seed * 0.15) / 0.85)
    const distance = (rays ? 94 : 42 + seed * 33) * (1 - (1 - t) ** 3)
    const x = confetti ? side * width * (0.5 - t * (0.3 + seed * 0.65)) : distance * Math.cos(angle)
    const y = confetti ? height * (0.5 - (2.4 + index % 7 * 0.28) * t * (1 - t)) : distance * Math.sin(angle)
    return {
      opacity: Math.max(0, Math.min(t * 10, 1, (1 - t) * 3)),
      transform: [{ translateX: x }, { translateY: y },
        { rotate: (confetti ? side * t * 15 : angle) + 'rad' }, { scale: 0.6 + 0.6 * Math.sin(Math.PI * t) }],
    }
  })
  return kind === 'sparkles' ? (
    <Animated.Text style={[{ position: 'absolute', color, fontSize: 17 }, motion]}>✦</Animated.Text>
  ) : (
    <Animated.View style={[{ position: 'absolute', width: rays ? 29 : 8, height: rays ? 4 : 14,
      borderRadius: 3, backgroundColor: color }, motion]} />
  )
}

export function Burst({ kind, delay = 0 }: { kind: Effect; delay?: number }) {
  const { width, height } = useWindowDimensions()
  const { colors } = useTheme()
  const reduced = useReducedMotion()
  const confetti = kind === 'confetti'
  const progress = useProgress(confetti ? 1750 : 950, delay)
  const palette = confetti ? [colors.accent, colors.support, badgeColors.metals.Gold[1], badgeColors.enamel.exercises[0]]
    : [badgeColors.metals.Gold[1], badgeColors.metals.Gold[2]]
  if (reduced) return null
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, { justifyContent: 'center', alignItems: 'center' }]}>
      {Array.from({ length: confetti ? 42 : 16 }, (_, i) => (
        <Particle key={i} index={i} kind={kind} width={width} height={height}
          progress={progress} color={palette[i % palette.length]} />
      ))}
    </View>
  )
}

export function CountUp({ value, from = 0, delay = 0, suffix = '', featured = false }: {
  value: number; from?: number; delay?: number; suffix?: string; featured?: boolean
}) {
  const { colors, ink } = useTheme()
  const reduced = useReducedMotion()
  const [count, setCount] = useState(from)
  useEffect(() => {
    if (reduced) return
    const start = Date.now() + delay
    let frame: number
    function tick() {
      const t = Math.max(0, Math.min(1, (Date.now() - start) / 650))
      const next = from + (value - from) * (1 - (1 - t) ** 3)
      setCount(t === 1 ? value : Number(next.toFixed(Number.isInteger(value) && Number.isInteger(from) ? 0 : 2)))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [delay, from, reduced, value])
  return (
    <Text accessibilityLabel={value + suffix} numberOfLines={1} adjustsFontSizeToFit
      className="text-center font-bold" style={{ color:featured ? ink.mint : colors.text, fontSize:featured ? 62 : 30, fontVariant: ['tabular-nums'] }}>
      {reduced ? value : count}{suffix}
    </Text>
  )
}
