import { useState } from 'react'
import { Text, View } from 'react-native'
import { dayKey, ranges, startOfRange, type Range } from '../lib/dates'
import { distribution, muscles, type Lift } from '../lib/training'
import { useTheme } from '../lib/theme'
import { Choices } from './Choices'
import { DateField } from './DateField'
import { MuscleMap } from './MuscleMap'

export function MuscleDistribution({ lifts }: { lifts: Lift[] }) {
  const { colors } = useTheme()
  const today = dayKey(new Date())
  const [range, setRange] = useState<Range>('Month')
  const [from, setFrom] = useState(startOfRange(today, 'Month'))
  const [to, setTo] = useState(today)
  const start = range === 'Custom' ? from : startOfRange(today, range)
  const end = range === 'Custom' ? to : today
  const { counts, peak, sets } = distribution(lifts, start, end)
  return (
    <>
      <Choices label="Time range" options={ranges} value={range} disabled={false} onSelect={setRange} />
      {range === 'Custom' && (
        <View>
          <DateField label="Start date" value={from} onChange={setFrom} />
          <DateField label="End date" value={to} onChange={setTo} />
        </View>
      )}
      {start > end ? (
        <Text style={{ color: colors.error }}>Choose a start date on or before the end date.</Text>
      ) : (
        <>
          <MuscleMap counts={counts} peak={peak} />
          <Text style={{ color: colors.muted }}>
            {sets ? 'Each set counts once for each primary and secondary muscle. Red marks the highest count in this period.'
              : 'No sets logged in this period. All muscles are blue until you log a set.'}
          </Text>
          {[...counts].sort((a, b) => b[1] - a[1]).map(([name, count]) => (
            <View key={name} className="flex-row justify-between">
              <Text style={{ color: colors.text }}>{name}{muscles.some(m => m === name) ? '' : ' (unmapped)'}</Text>
              <Text style={{ color: colors.muted }}>{count} {count === 1 ? 'set' : 'sets'}</Text>
            </View>
          ))}
        </>
      )}
    </>
  )
}
