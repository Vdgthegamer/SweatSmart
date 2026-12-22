import { useEffect } from 'react'
import { Pressable, type PressableProps } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated'
import { useTheme } from '../lib/theme'

type ButtonProps = PressableProps & { className?: string; grow?: boolean; compact?: boolean }

export function MotionButton({ grow, compact, onPressIn, onPressOut, ...props }: ButtonProps) {
  const reduced = useReducedMotion()
  const scale = useSharedValue(1)
  const motion = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }))
  return (
    <Animated.View style={[{ maxWidth: '100%' }, grow && { flex: 1, minWidth: 44 }, motion]}>
      <Pressable {...props}
        onPressIn={event => {
          if (!reduced) scale.set(withTiming(compact ? 0.92 : 0.97, { duration: 85 }))
          onPressIn?.(event)
        }}
        onPressOut={event => {
          if (!reduced) scale.set(withSpring(1, { damping: 17, stiffness: 340 }))
          onPressOut?.(event)
        }} />
    </Animated.View>
  )
}

export function ProgressFill({ fraction, vertical = false }: { fraction: number; vertical?: boolean }) {
  const { colors } = useTheme()
  const reduced = useReducedMotion()
  const target = Math.max(0, Math.min(1, fraction))
  const progress = useSharedValue(reduced ? target : 0)
  useEffect(() => {
    progress.set(reduced ? target : withTiming(target, { duration: 440, easing: Easing.out(Easing.cubic) }))
  }, [progress, reduced, target])
  const fill = useAnimatedStyle(() => vertical
    ? { transform: [{ scaleY: progress.get() }] }
    : { width: `${progress.get() * 100}%` as const })
  return <Animated.View style={[{ height: '100%', borderRadius: vertical ? 6 : 12, backgroundColor: colors.accent },
    vertical && { transformOrigin: 'bottom' }, fill]} />
}
