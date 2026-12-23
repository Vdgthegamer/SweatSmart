import Ionicons from '@expo/vector-icons/Ionicons'
import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { cancelAnimation, useAnimatedProps, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import Svg, { Circle, G } from 'react-native-svg'
import { useTheme } from '../lib/theme'

const Arc = Animated.createAnimatedComponent(Circle)
const length = 2 * Math.PI * 35

export function GoalRing({ progress }: { progress: number }) {
  const { ink } = useTheme()
  const reduced = useReducedMotion()
  const fraction = Math.min(progress, 1)
  const fill = useSharedValue(reduced ? fraction : 0)
  useEffect(() => {
    fill.set(reduced ? fraction : withTiming(fraction, { duration: 540 }))
    return () => cancelAnimation(fill)
  }, [fraction, fill, reduced])
  const arc = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - fill.get()) }))
  return (
    <View className="items-center justify-center" style={{ width: 88, height: 88 }}>
      <Svg width={88} height={88} style={StyleSheet.absoluteFill} accessible={false}>
        <Circle cx={44} cy={44} r={44} fill={ink.carbon} />
        <G rotation={-90} origin="44,44" strokeWidth={7} fill="none">
          <Circle cx={44} cy={44} r={35} stroke={ink.mint} opacity={0.18} />
          {fraction > 0 && <Arc cx={44} cy={44} r={35} stroke={ink.mint} strokeLinecap="round"
            strokeDasharray={[length, length]} animatedProps={arc} />}
        </G>
      </Svg>
      <Ionicons name={fraction === 1 ? 'checkmark' : 'flash'} size={34} color={ink.mint} />
    </View>
  )
}
