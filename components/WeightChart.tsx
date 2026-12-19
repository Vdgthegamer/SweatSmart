import { useState } from 'react'
import { Text, View } from 'react-native'
import Svg, { Circle, Line, Polyline, Text as Label } from 'react-native-svg'
import { chartPoints, dayKey, startOfRange, ranges, type Measurement, type Range } from '../lib/dates'
import { displayWeight, type Unit } from '../lib/weight'
import { useTheme } from '../lib/theme'
import { Choices } from './Choices'
import { DateField } from './DateField'

export function WeightChart({ rows, unit }: { rows: Measurement[]; unit: Unit }) {
  const { colors } = useTheme()
  const today = dayKey(new Date())
  const [range, setRange] = useState<Range>('Month')
  const [from, setFrom] = useState(startOfRange(today, 'Month'))
  const [to, setTo] = useState(today)
  const start = range === 'Custom' ? from : startOfRange(today, range)
  const end = range === 'Custom' ? to : today
  const points = chartPoints(rows, start, end)
  const values = points.map(p => p.weight_kg)
  const low = Math.min(...values)
  const high = Math.max(...values)
  const pad = Math.max(0.5, (high - low) * 0.1)
  const ticks = [high + pad, (low + high) / 2, low - pad]
  const coords = points.map(p => ({
    x: 56 + 232 * p.fraction,
    y: 14 + 132 * (high + pad - p.weight_kg) / (high - low + 2 * pad),
  }))
  const latest = points[points.length - 1]

  return (
    <View className="mt-2 gap-4 border-t pt-5" style={{ borderTopColor: colors.border }}>
      <Text accessibilityRole="header" className="text-lg font-bold" style={{ color: colors.text }}>Weight history</Text>
      <Choices label="Time range" options={ranges} value={range} disabled={false} onSelect={setRange} />
      {range === 'Custom' && (
        <View>
          <DateField label="Start date" value={from} onChange={setFrom} />
          <DateField label="End date" value={to} onChange={setTo} />
        </View>
      )}
      {start > end ? (
        <Text style={{ color: colors.error }}>Choose a start date on or before the end date.</Text>
      ) : !latest ? (
        <Text style={{ color: colors.muted }}>No measurements in this range.</Text>
      ) : (
        <View className="gap-2">
          <Text style={{ color: colors.text }} className="font-semibold">
            {displayWeight(latest.weight_kg, unit)} {unit} · {latest.measured_on}
          </Text>
          <Svg width="100%" height={174} viewBox="0 0 300 160">
            {ticks.map((tick, i) => (
              <Line key={i} x1={52} x2={294} y1={14 + 66*i} y2={14 + 66*i}
                stroke={colors.border} strokeDasharray="4 4" />
            ))}
            {ticks.map((tick, i) => (
              <Label key={i} x={46} y={18 + 66*i} textAnchor="end" fontSize={11} fill={colors.muted}>
                {displayWeight(tick, unit)}
              </Label>
            ))}
            {coords.length > 1 && <Polyline points={coords.map(p => p.x + ',' + p.y).join(' ')}
              stroke={colors.accent} strokeWidth={2.5} fill="none" />}
            {coords.map(({ x, y }, i) => (
              <Circle key={points[i].measured_on} cx={x} cy={y} r={coords.length > 50 ? 1.5 : 4} fill={colors.accent} />
            ))}
          </Svg>
          <View className="flex-row justify-between">
            <Text style={{ color: colors.muted }}>{start}</Text>
            <Text style={{ color: colors.muted }}>{end}</Text>
          </View>
        </View>
      )}
    </View>
  )
}
