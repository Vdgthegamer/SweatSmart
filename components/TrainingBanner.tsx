import { useCallback } from 'react'
import { useFocusEffect } from 'expo-router'
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated'
import { MotionButton } from './Motion'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Text, useWindowDimensions, View } from 'react-native'
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'
import { useTheme } from '../lib/theme'

function Dumbbell() {
  const { ink } = useTheme()
  return (
    <Svg width="100%" height="100%" viewBox="0 0 154 130">
      {[49, 61, 73].map(r => <Circle key={r} cx={82} cy={64} r={r} fill="none" stroke={ink.rim} opacity={0.22} />)}
      <G transform="rotate(-32 77 65)">
        <Rect x={9} y={58} width={136} height={14} rx={4} fill={ink.soft} />
        <Rect x={9} y={60} width={136} height={4} fill={ink.white} />
        <Rect x={9} y={68} width={136} height={4} fill={ink.rim} />
        {[114, 132, 46, 28].map((x, i) => {
          const r = i % 2 ? 28 : 38
          return (
            <G key={x}>
              <Ellipse cx={x - 16} cy={65} rx={12} ry={r} fill={ink.mint} />
              <Rect x={x - 16} y={65 - r} width={16} height={2 * r} fill={ink.rim} />
              <Rect x={x - 16} y={65 - r} width={16} height={r / 2} fill={ink.mint} />
              <Rect x={x - 16} y={65 + r / 2} width={16} height={r / 2} fill={ink.plate} />
              <Ellipse cx={x} cy={65} rx={12} ry={r} fill={ink.shadow} stroke={ink.mint} strokeWidth={1.5} />
              <Ellipse cx={x} cy={65} rx={8} ry={r * 0.72} fill={ink.plate} />
              <Ellipse cx={x} cy={65} rx={4} ry={9} fill={ink.deep} />
            </G>
          )
        })}
        <Rect x={132} y={59} width={12} height={12} fill={ink.soft} />
        <Ellipse cx={144} cy={65} rx={3} ry={6} fill={ink.white} />
      </G>
      <Path d="M28 12l2 8 8 2-8 2-2 8-2-8-8-2 8-2z M126 88l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill={ink.mint} />
    </Svg>
  )
}

type Props = { title: string; detail: string; onPress: () => void; resume?: boolean; saving?: boolean }

export function TrainingBanner({ title, detail, onPress, resume, saving }: Props) {
  const { ink } = useTheme()
  const { width, fontScale } = useWindowDimensions()
  const showArt = width / fontScale >= 360
  const reduced = useReducedMotion()
  const lift = useSharedValue(0)
  useFocusEffect(useCallback(() => {
    if (reduced || !showArt) return
    lift.set(withDelay(110, withSequence(
      withTiming(1, { duration: 230 }),
      withSpring(0, { damping: 12, stiffness: 210 }),
    )))
    return () => {
      cancelAnimation(lift)
      lift.set(0)
    }
  }, [lift, reduced, showArt]))
  const art = useAnimatedStyle(() => ({
    transform: [{ translateY: -8 * lift.get() }, { rotate: `${-9 * lift.get()}deg` }],
  }))
  return (
    <View className="overflow-hidden rounded-3xl p-5" style={{ backgroundColor: ink.forest }}>
      {showArt && (
        <View pointerEvents="none" accessible={false} className="absolute right-0 top-0 h-32 w-36">
          <Animated.View style={[{ flex: 1 }, art]}><Dumbbell /></Animated.View>
        </View>
      )}
      <View className="gap-1 pb-4" style={{ paddingRight: showArt ? 128 : 0, minHeight: showArt ? 112 : 0 }}>
        <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: ink.mint }}>
          {resume ? 'In progress' : 'Your workout'}
        </Text>
        <Text className="text-2xl font-bold" style={{ color: ink.white }}>{title}</Text>
        <Text style={{ color: ink.soft }}>{detail}</Text>
      </View>
      <MotionButton accessibilityRole="button" onPress={onPress} disabled={saving}
        className="min-h-14 flex-row items-center justify-center gap-2 rounded-2xl px-3 py-3 active:opacity-80 disabled:opacity-50"
        style={{ backgroundColor: ink.mint }}>
        <Ionicons name="play" size={17} color={ink.deep} />
        <Text className="shrink text-base font-bold" style={{ color: ink.deep }}>
          {saving ? 'Saving…' : resume ? 'Resume workout' : 'Start workout'}
        </Text>
      </MotionButton>
    </View>
  )
}
