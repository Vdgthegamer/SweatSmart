import { Text, View } from 'react-native'
import Svg, { Circle, Line, Polyline } from 'react-native-svg'
import type { sessions } from '../lib/progression'
import { useTheme } from '../lib/theme'
import { displayWeight, type Unit } from '../lib/weight'
import { Section } from './Section'

export function SessionChart({ rows, metric, unit }: {
  rows: ReturnType<typeof sessions>; metric: 'weight' | 'volume' | 'reps' | 'max'; unit: Unit
}) {
  const { colors } = useTheme()
  const title = { weight: 'Best weight', reps: 'Most reps in one set', volume: 'Session volume', max: 'Estimated 1RM · Epley' }
  const values = rows.map(r => r[metric])
  const low = Math.min(...values)
  const high = Math.max(...values)
  const label = (n: number) => metric === 'reps' ? n + ' reps' : displayWeight(n,unit) + ' ' + unit
  const points = values.map((v,i) => ({
    x: 6 + i * 288 / (rows.length - 1), y: high === low ? 60 : 110 - (v-low) * 100 / (high-low),
  }))
  return (
    <Section title={title[metric]}>
      <Text style={{ color: colors.text }}>Latest {label(values[values.length-1])} · Peak {label(high)}</Text>
      <Svg viewBox="0 0 300 120" width="100%" height={120} accessibilityLabel={values.map(label).join(', ')}>
        {[10,60,110].map(y => <Line key={y} x1={0} x2={300} y1={y} y2={y} stroke={colors.border} strokeDasharray="4 4" />)}
        <Polyline points={points.map(p => p.x + ',' + p.y).join(' ')} stroke={colors.accent} fill="none" strokeWidth={3} />
        {points.map((p,i) => <Circle key={i} cx={p.x} cy={p.y} r={3} fill={colors.accent} />)}
      </Svg>
      <View className="flex-row flex-wrap justify-between">
        <Text style={{ color: colors.muted }}>{rows[0].day}</Text>
        <Text style={{ color: colors.muted }}>{rows[rows.length-1].day}</Text>
      </View>
    </Section>
  )
}
