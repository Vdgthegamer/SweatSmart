import { useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { Text } from 'react-native'
import { Choices } from '../components/Choices'
import { DateField } from '../components/DateField'
import { DetailScreen } from '../components/DetailScreen'
import { Section } from '../components/Section'
import { SessionChart } from '../components/SessionChart'
import { SetList } from '../components/SetList'
import { useAuth } from '../lib/auth'
import { dayKey, startOfRange } from '../lib/dates'
import { sessions } from '../lib/progression'
import { useTheme } from '../lib/theme'
import { useTraining } from '../lib/useTraining'

const ranges = { '1M':'Month', '3M':'3 months', '6M':'6 months', '1Y':'Year' } as const
const options = ['1M','3M','6M','1Y','All','Custom'] as const

export default function Progress() {
  const { id, name } = useLocalSearchParams<{id:string; name:string}>()
  const { colors } = useTheme()
  const { data, failed, retry } = useTraining(useAuth().session!.user.id)
  const [range, select] = useState<typeof options[number]>('All')
  const today = dayKey(new Date())
  const [from, start] = useState(startOfRange(today,'Month'))
  const [to, end] = useState(today)
  const first = range === 'Custom' ? from : range === 'All' ? '' : startOfRange(today,ranges[range])
  const last = range === 'Custom' ? to : today
  const rows = sessions(data?.lifts ?? [],id,first,last)
  return (
    <DetailScreen title={name || 'Exercise progression'} failed={failed} retry={retry} loading={!data}>
      <Choices label="Time range" options={options} value={range} onSelect={select} disabled={false} />
      {range === 'Custom' && <>
        <DateField label="Start date" value={from} onChange={start} />
        <DateField label="End date" value={to} onChange={end} />
      </>}
      {first > last ? <Text style={{ color: colors.error }}>Start date must be on or before end date.</Text>
        : rows.length < 2 ? <Text style={{ color: colors.muted }}>Charts need two sessions. Log another workout or widen the range.</Text>
        : data && (['weight','reps','volume','max'] as const).map(metric =>
          <SessionChart key={metric} rows={rows} metric={metric} unit={data.unit} />)}
      {data && rows.slice().reverse().map(row => (
        <Section key={row.key} title={row.day}><SetList sets={row.sets} unit={data.unit} /></Section>
      ))}
    </DetailScreen>
  )
}
