import { ProgressFill } from './Motion'
import { useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { cardioStats } from '../lib/activities'
import type { WorkoutRow } from '../lib/history'
import { dayKey, ranges, startOfRange, type Range } from '../lib/dates'
import { useTheme } from '../lib/theme'
import { Choices } from './Choices'
import { DateField } from './DateField'

export function CardioStats({ rows }: { rows: WorkoutRow[] }) {
  const { colors } = useTheme()
  const today = dayKey(new Date())
  const [range, choose] = useState<Range>('Month')
  const [from, start] = useState(startOfRange(today,'Month'))
  const [to, end] = useState(today)
  const [type, filter] = useState('All')
  const first = range === 'Custom' ? from : startOfRange(today,range)
  const last = range === 'Custom' ? to : today
  const all = cardioStats(rows,first,last)
  const selected = all.byType.some(([name]) => name === type) ? type : 'All'
  const stats = selected === 'All' ? all : cardioStats(rows,first,last,selected)
  const peak = Math.max(...stats.daily.map(([,n]) => n))
  return (
    <View className="gap-4">
      <Choices label="Time range" options={ranges} value={range} disabled={false} onSelect={choose} />
      {range === 'Custom' && <>
        <DateField label="Start date" value={from} onChange={start} />
        <DateField label="End date" value={to} onChange={end} />
      </>}
      {first > last ? <Text style={{ color:colors.error }}>Start must be on or before the end date.</Text>
        : !stats.sessions ? <Text style={{ color:colors.muted }}>No cardio in this range. Start an Other workout or extend a session.</Text>
        : <>
          <Choices label="Activity" options={['All',...all.byType.map(([name])=>name)]} value={selected} disabled={false} onSelect={filter} />
          <Text style={{ color:colors.text }} className="text-lg font-bold">
            {stats.minutes} min · {stats.sessions} {stats.sessions === 1 ? 'session' : 'sessions'}
          </Text>
          {!!stats.km && <Text style={{ color:colors.text }}>{Number(stats.km.toFixed(3))} km · {stats.pace} min/km average for entries with distance</Text>}
          <Text style={{ color:colors.muted }}>Minutes per training day</Text>
          <ScrollView horizontal className="pb-2">
            {stats.daily.map(([day,n]) => (
              <View key={day} className="items-center justify-end gap-1 px-2">
                <Text style={{ color:colors.text }}>{n}</Text>
                <View style={{ width: 24, height: Math.max(3, 100 * n / peak) }}>
                  <ProgressFill fraction={1} vertical />
                </View>
                <Text style={{ color:colors.muted }}>{day}</Text>
              </View>
            ))}
          </ScrollView>
          {stats.byType.map(([name,n]) => (
            <View key={name} className="gap-1">
              <Text style={{ color:colors.text }}>{name} · {n} min</Text>
              <View style={{ height:7, borderRadius:4, backgroundColor:colors.border }}>
                <ProgressFill fraction={n / stats.minutes} />
              </View>
            </View>
          ))}
        </>}
    </View>
  )
}
