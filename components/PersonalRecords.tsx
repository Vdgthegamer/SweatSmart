import { Text, View } from 'react-native'
import { records, type Lift } from '../lib/training'
import { displayWeight, type Unit } from '../lib/weight'
import { useTheme } from '../lib/theme'

export function PersonalRecords({ lifts, unit }: { lifts: Lift[]; unit: Unit }) {
  const { colors } = useTheme()
  if (!lifts.length) return <Text style={{ color: colors.muted }}>No recorded sets yet.</Text>
  return (
    <>
      <Text style={{ color: colors.muted }}>All time · Estimated one-rep max uses the Epley formula.</Text>
      {records(lifts).map(({ name, weight, reps, max }, index) => (
        <View key={index} className="gap-1 border-t pt-3" style={{ borderColor: colors.border }}>
          <Text className="font-bold" style={{ color: colors.text }}>{name}</Text>
          <Text style={{ color: colors.text }}>Heaviest · {displayWeight(weight, unit)} {unit}</Text>
          <Text style={{ color: colors.text }}>Most reps · {reps}</Text>
          <Text style={{ color: colors.text }}>Estimated 1RM · {displayWeight(max, unit)} {unit}</Text>
        </View>
      ))}
    </>
  )
}
