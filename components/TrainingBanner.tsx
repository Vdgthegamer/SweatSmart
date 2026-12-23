import { useCallback } from 'react'
import { useFocusEffect } from 'expo-router'
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated'
import { MotionButton } from './Motion'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Text, useWindowDimensions, View } from 'react-native'
import { Display, Track } from './Brand'
import { WeightPlate } from './WeightPlate'
import { useTheme } from '../lib/theme'

type Props = { title: string; detail: string; onPress: () => void; resume?: boolean; saving?: boolean }

export function TrainingBanner({ title, detail, onPress, resume, saving }: Props) {
  const { ink } = useTheme()
  const { width, fontScale } = useWindowDimensions()
  const showArt = width / fontScale >= 310
  // Leave room for the plate and both 20-point gutters on each side.
  const size = Math.max(16, Math.min(54, Math.floor((width - 80) * (showArt ? 0.19 : 0.35) / fontScale)))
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
      <Track />
      {showArt && (
        <View pointerEvents="none" accessible={false} style={{ position:'absolute', width:'57%', height:205, top:-6, right:-11 }}>
          <Animated.View style={[{ flex:1 },art]}><WeightPlate /></Animated.View>
        </View>
      )}
      <View style={{ paddingRight: showArt ? '47%' : 0, minHeight: 174, paddingBottom: 16, justifyContent: 'center' }}>
        {resume ? <>
          <Text className="mb-1 text-xs font-bold uppercase tracking-widest" style={{ color:ink.mint }}>In progress</Text>
          <Text className="mb-2 text-2xl font-bold" style={{color:ink.white}}>{title}</Text>
        </> : <Display size={size} accessibilityRole="header" accessibilityLabel={title} style={{color:ink.white,lineHeight:size,paddingBottom:8}}>
          LET’S{'\n'}<Text style={{color:ink.mint}}>TRAIN.</Text>
        </Display>}
        <Text className="text-sm font-medium" numberOfLines={resume ? 3 : undefined} style={{ color: ink.soft }}>{detail}</Text>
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
