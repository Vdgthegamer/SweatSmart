import { useEffect } from 'react'
import { AppState, Text, useWindowDimensions, View } from 'react-native'
import Animated, {
  cancelAnimation, Easing, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, G } from 'react-native-svg'
import { useTheme } from '../lib/theme'
import { clock, remainingSeconds, restFraction } from '../lib/workoutSession'

const Arc = Animated.createAnimatedComponent(Circle)
const circumference = 2 * Math.PI * 130
const tick = 2 * Math.PI * 115 / 60

type Props = { deadline: number; startedAt: number; now: number }

export function RestDial({ deadline, startedAt, now }: Props) {
  const { colors } = useTheme()
  const { height, width } = useWindowDimensions()
  const size = Math.min(332, width - 48, Math.max(156, height * 0.48))
  const seconds = remainingSeconds(deadline, now)
  const time = clock(seconds)
  const duration = deadline - startedAt
  const reduced = useReducedMotion()
  const fraction = restFraction(deadline - now, duration)
  const progress = useSharedValue(fraction)
  const scale = useSharedValue(1)

  // Run the sweep independently of JS ticks. Re-sync to the real deadline on edits or foreground.
  useEffect(() => {
    if (reduced) return
    function sync() {
      const left = Math.max(0, deadline - Date.now())
      const settle = Math.min(left, 180)
      progress.set(withSequence(
        withTiming(restFraction(left - settle, duration), { duration: settle }),
        withTiming(0, { duration: left - settle, easing: Easing.linear }),
      ))
    }
    sync()
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') sync()
    })
    return () => {
      listener.remove()
      cancelAnimation(progress)
    }
  }, [deadline, duration, progress, reduced])

  useEffect(() => {
    if (!reduced && seconds > 0 && seconds <= 3) {
      scale.set(withSequence(withTiming(1.06, { duration: 140 }), withTiming(1, { duration: 300 })))
    }
  }, [reduced, seconds, scale])
  const pulse = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }))
  const arc = useAnimatedProps(() => ({ strokeDashoffset: circumference * (1 - progress.get()) }))

  return (
    <View style={{ width: size, height: size, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
      <Svg width={size} height={size} viewBox="0 0 280 280" style={{ position: 'absolute' }} accessible={false}>
        <G transform="rotate(-90 140 140)" fill="none">
          <Circle cx={140} cy={140} r={130} stroke={colors.accent} strokeOpacity={0.13} strokeWidth={10} />
          <Circle cx={140} cy={140} r={115} stroke={colors.muted} strokeOpacity={0.4} strokeWidth={5}
            strokeDasharray={[1.4, tick - 1.4]} />
          <Arc cx={140} cy={140} r={130} stroke={colors.accent} strokeWidth={10} strokeLinecap="round"
            strokeDasharray={[circumference, circumference]} animatedProps={reduced ? undefined : arc}
            strokeDashoffset={reduced ? circumference * (1 - restFraction(seconds * 1000, duration)) : undefined} />
        </G>
      </Svg>
      <Text accessibilityRole="header" maxFontSizeMultiplier={1.4}
        style={{ fontWeight: '600', fontSize: size * 0.073, color: colors.accent }}>Rest</Text>
      <Animated.Text accessibilityRole="timer" accessibilityLabel={`Rest remaining ${time}`}
        numberOfLines={1} adjustsFontSizeToFit
        style={[pulse, { width: '71%', textAlign: 'center', fontWeight: 'bold', color: colors.text,
          fontSize: size * 0.24, fontVariant: ['tabular-nums'] }]}>
        {time}
      </Animated.Text>
    </View>
  )
}
