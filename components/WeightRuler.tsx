import * as Haptics from 'expo-haptics'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Keyboard, PanResponder, Platform, Text, View } from 'react-native'
import { moveLoad } from '../lib/loadSteps'
import { useTheme } from '../lib/theme'
import type { Unit } from '../lib/weight'

const spacing = 58
const marks = Array.from({ length: 13 }, (_, i) => i - 6)

type Props = {
  value: number
  step: number
  unit: Unit
  disabled: boolean
  onChange: (value: number) => void
}

// A fixed window of marks allows any load without creating thousands of scroll items.
// Preview the drag locally. Persist only the final tick to the workout draft.
export function WeightRuler({ value, step, unit, disabled, onChange }: Props) {
  const { colors } = useTheme()
  const [drag, setDrag] = useState(0)
  const selected = useRef(0)
  const origin = value / step
  const position = Math.max(0, origin + drag)
  const tick = Math.round(position)
  useEffect(() => {
    if (drag !== 0 && selected.current !== tick) void Haptics.selectionAsync().catch(() => {})
    selected.current = tick
  }, [drag, tick])
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => Platform.OS === 'web' && !disabled,
    onMoveShouldSetPanResponderCapture: (_, { dx, dy }) => !disabled && Math.abs(dx) > Math.max(6, Math.abs(dy)),
    onPanResponderGrant: () => Keyboard.dismiss(),
    onPanResponderMove: (_, { dx }) => setDrag(-dx / spacing),
    onPanResponderRelease(_, { dx }) {
      setDrag(0)
      const ticks = Math.round(-dx / spacing)
      if (ticks !== 0) onChange(moveLoad(value, ticks, step))
    },
    onPanResponderTerminate: () => setDrag(0),
  }), [disabled, onChange, value, step])
  return (
    <View {...pan.panHandlers} accessible accessibilityRole="adjustable" accessibilityLabel="Weight ruler"
      accessibilityHint={`Adjust by ${step} ${unit}`} accessibilityValue={{ text: value + ' ' + unit }}
      accessibilityState={{ disabled }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) => {
        if (!disabled) onChange(moveLoad(value, nativeEvent.actionName === 'increment' ? 1 : -1, step))
      }}
      className="h-14 overflow-hidden rounded-xl" style={{ backgroundColor: colors.background }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: '50%', top: 0, bottom: 0 }}>
        {marks.map(offset => {
          const index = tick + offset
          if (index < 0) return null
          const active = offset === 0 && (drag !== 0 || Number.isInteger(origin))
          return (
            <View key={offset} style={{ position: 'absolute', left: (index - position - 0.5) * spacing,
              width: spacing, alignItems: 'center', top: 7 }}>
              <Text selectable={false} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2} className="text-sm font-bold"
                style={{ userSelect: 'none', color: active ? colors.accent : colors.muted }}>{index * step}</Text>
              <View className="mt-1 h-3 rounded-full" style={{ width: active ? 3 : 1,
                backgroundColor: active ? colors.accent : colors.muted }} />
              <View className="absolute bottom-0 h-1.5 w-px" style={{ right: 0, backgroundColor: colors.border }} />
            </View>
          )
        })}
        <View style={{ position: 'absolute', bottom: 0, left: -10, width: 20, height: 4,
          backgroundColor: colors.accent, borderRadius: 2 }} />
      </View>
    </View>
  )
}
