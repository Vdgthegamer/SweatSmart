import Ionicons from '@expo/vector-icons/Ionicons'
import { useState, type ReactNode } from 'react'
import { View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, withTiming } from 'react-native-reanimated'
import { useTheme } from '../lib/theme'

const timing = { duration: 220, easing: Easing.out(Easing.cubic) }

export function DisclosureArrow({ open }: { open: boolean }) {
  const { colors } = useTheme()
  const reduced = useReducedMotion()
  const turn = useAnimatedStyle(() => {
    const angle = open ? '180deg' : '0deg'
    return { transform: [{ rotate: reduced ? angle : withTiming(angle, timing) }] }
  })
  return (
    <Animated.View style={turn}>
      <Ionicons name="chevron-down" size={18} color={colors.muted} />
    </Animated.View>
  )
}

export function Disclosure({ open, children }: { open: boolean; children: ReactNode }) {
  const reduced = useReducedMotion()
  const [height, setHeight] = useState<number>()
  const motion = useAnimatedStyle(() => {
    const target = open ? height ?? 0 : 0
    return {
      height: reduced ? target : withTiming(target, timing),
      opacity: reduced ? Number(open) : withTiming(Number(open), { duration: 150 }),
    }
  })
  // Measure at full width outside the animated height. Keep form state after the first opening.
  if (!open && height === undefined) return null
  return (
    <Animated.View style={[{ overflow: 'hidden' }, motion]} pointerEvents={open ? 'auto' : 'none'}
      accessibilityElementsHidden={!open} importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }}
        onLayout={event => setHeight(event.nativeEvent.layout.height)}>
        {children}
      </View>
    </Animated.View>
  )
}
