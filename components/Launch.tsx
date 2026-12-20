import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState, type ReactNode } from 'react'
import { Image, StyleSheet, View } from 'react-native'
import Animated, { interpolate, interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { dashboard, useTheme } from '../lib/theme'

export function Launch({ children }: { children: ReactNode }) {
  const { colors } = useTheme()
  const [loaded, imageReady] = useState(false)
  const [laidOut, layoutReady] = useState(false)
  const [finished, finish] = useState(false)
  const reduced = useReducedMotion()
  const progress = useSharedValue(0)
  const background = colors.background

  useEffect(() => {
    if (!loaded || !laidOut || finished) return
    // Match the native image dimensions and wait for its JS replacement to paint.
    const frame = requestAnimationFrame(() => {
      SplashScreen.hide()
      if (reduced) return finish(true)
      progress.set(withTiming(1, { duration: 1050 }, complete => {
        if (complete) scheduleOnRN(finish, true)
      }))
    })
    return () => cancelAnimationFrame(frame)
  }, [loaded, laidOut, finished, progress, reduced])

  const panel = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.get(), [0.64, 0.92], [dashboard.forest, background]),
    opacity: interpolate(progress.get(), [0.79, 1], [1, 0], 'clamp'),
  }))
  const mark = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.59, 0.77], [1, 0], 'clamp'),
    transform: [
      { translateY: interpolate(progress.get(), [0, 0.38, 0.6, 1], [0, -34, -28, -28]) },
      { scale: interpolate(progress.get(), [0, 0.28, 0.5, 1], [1, 1.09, 1, 1]) },
    ],
  }))
  const title = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.17, 0.36, 0.59, 0.77], [0, 1, 1, 0], 'clamp'),
    transform: [{ translateY: interpolate(progress.get(), [0.17, 0.36], [12, 0], 'clamp') }],
  }))

  return (
    <View style={{ flex:1, backgroundColor:background }}>
      {children}
      {!finished && (
        <Animated.View accessibilityViewIsModal onLayout={() => layoutReady(true)}
          style={[StyleSheet.absoluteFill, { alignItems:'center', justifyContent:'center' }, panel]}>
          <StatusBar style="light" />
          <Animated.View style={mark}>
            <Image source={require('../assets/splash-icon.png')} style={{ width:160, height:160 }}
              resizeMode="contain" fadeDuration={0} onLoadEnd={() => imageReady(true)} />
          </Animated.View>
          <Animated.Text maxFontSizeMultiplier={1.3} style={[{
            position:'absolute', top:'50%', marginTop:54, fontSize:30, fontStyle:'italic',
            color:dashboard.white, fontWeight:'900',
          }, title]}>SweatSmart</Animated.Text>
        </Animated.View>
      )}
    </View>
  )
}
