import { Text } from 'react-native'
import type { LoggedLift } from '../lib/progression'
import { useTheme } from '../lib/theme'
import { displayWeight, type Unit } from '../lib/weight'

export function SetList({ sets, unit }: { sets: LoggedLift[]; unit: Unit }) {
  const { colors } = useTheme()
  return sets.map((s,i) => (
    <Text key={i} style={{ color: colors.text, fontVariant: ['tabular-nums'] }}>
      {i+1}.  {displayWeight(s.weight_kg,unit)} {unit} × {s.reps} · Comfort {6-s.feel}/5
    </Text>
  ))
}
