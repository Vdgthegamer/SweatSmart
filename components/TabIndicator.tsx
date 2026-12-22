import { I18nManager, useWindowDimensions } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '../lib/theme'

export function TabIndicator({ index, count }: { index: number; count: number }) {
  const { colors } = useTheme()
  const { width } = useWindowDimensions()
  const { left, right } = useSafeAreaInsets()
  const reduced = useReducedMotion()
  // Match the symmetric horizontal padding of the bottom tab bar in landscape.
  const slot = (width - 2 * Math.max(left, right)) / count
  const offset = (index - (count - 1) / 2) * slot * (I18nManager.isRTL ? -1 : 1)
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: reduced ? offset : withTiming(offset, { duration: 210, easing: Easing.out(Easing.cubic) }) }],
  }))
  return (
    <Animated.View pointerEvents="none" style={[{
      alignSelf: 'center', height: 3, width: 28, borderRadius: 2, backgroundColor: colors.accent,
    }, slide]} />
  )
}
