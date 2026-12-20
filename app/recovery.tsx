import { useRecovery } from '../lib/useRecovery'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { DetailScreen } from '../components/DetailScreen'
import { MuscleDiagram } from '../components/MuscleMap'
import { recoveryNotice } from '../lib/legal'
import { Section } from '../components/Section'
import { useAuth } from '../lib/auth'
import { heat, useTheme } from '../lib/theme'
import type { Muscle } from '../lib/training'
import { useTraining } from '../lib/useTraining'
import { displayWeight } from '../lib/weight'

export default function Recovery() {
  const { colors } = useTheme()
  const { data, failed, retry } = useTraining(useAuth().session!.user.id)
  const [selected, select] = useState<Muscle>()
  const rows = useRecovery(data?.lifts).slice().sort((a,b) => a.percent-b.percent)
  const row = rows.find(r => r.name === selected) ?? rows[0]
  const color = (p:number) => p === 100 ? colors.accent : p >= 50 ? heat[4] : colors.danger
  return (
    <DetailScreen title="Muscle recovery" loading={!data} failed={failed} retry={retry}>
      <Text style={{ color:colors.muted }}>{recoveryNotice}</Text>
      {!data?.lifts.length ? <Text style={{ color:colors.text }}>Save your first workout to see recovery.</Text> : <>
        <Text style={{ color:colors.text }}>Tap a muscle · Red 0–49% · Amber 50–99% · Green ready</Text>
        <MuscleDiagram onSelect={select} colorFor={name => color(rows.find(r => r.name === name)!.percent)} />
        <Section title={row.name + ' · ' + row.percent + '%'}>
          <Text style={{ color:colors.text }}>{row.last ? 'Last trained · ' + new Date(row.last).toLocaleString() : 'No training in the last 7 days'}</Text>
          <Text style={{ color:colors.text }}>{row.percent === 100 ? 'Estimated ready now' : 'Estimated ready · ' + new Date(row.ready).toLocaleString()}</Text>
          <Text style={{ color:colors.text }}>7 days · {row.sets} sets · {displayWeight(row.volume,data.unit)} {data.unit} volume</Text>
        </Section>
        <View className="flex-row flex-wrap gap-2">
          {rows.map(r => <Pressable key={r.name} onPress={() => select(r.name)} className="rounded-xl border p-3" style={{ borderColor:color(r.percent) }}>
            <Text style={{ color:colors.text }}>{r.name} {r.percent}%</Text>
          </Pressable>)}
        </View>
      </>}
    </DetailScreen>
  )
}
