import { historyCard } from '../lib/shareCard'
import { ShareWorkout } from '../components/share/ShareWorkout'
import { activityText, workoutText } from '../lib/activities'
import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { Alert, Text, View } from 'react-native'
import { Action } from '../components/Action'
import { Consistency } from '../components/Consistency'
import { DeleteButton } from '../components/DeleteButton'
import { DetailScreen } from '../components/DetailScreen'
import { Section } from '../components/Section'
import { SetList } from '../components/SetList'
import { useActiveWorkout } from '../lib/activeWorkout'
import { useAuth } from '../lib/auth'
import { dayKey } from '../lib/dates'
import { repeatPlan, timeline } from '../lib/history'
import { useTheme } from '../lib/theme'
import { useTraining } from '../lib/useTraining'
import { useWorkoutHome } from '../lib/useWorkoutHome'
import { clock } from '../lib/workoutSession'

export default function History() {
  const id = useAuth().session!.user.id
  const { colors } = useTheme()
  const { data, failed, retry } = useTraining(id)
  const home = useWorkoutHome(id)
  const { draft, start } = useActiveWorkout()
  const router = useRouter()
  const [date, select] = useState(() => dayKey(new Date()))
  const list = useMemo(() => data ? timeline(data.workouts,data.lifts,data.unit) : [], [data])
  const matches = list.filter(w => w.performed_on === date)
  return (
    <DetailScreen title="Workout history" failed={failed || !!home.error} loading={!data || !home.data}
      retry={() => { retry(); home.reload() }}>
      {data && <Consistency days={data.days} goal={data.goal ?? 1} selected={date} onSelect={select} />}
      <Text className="text-lg font-bold" style={{ color:colors.text }}>{date}</Text>
      {!matches.length && <Text style={{ color:colors.muted }}>No workouts on this day. Tap a highlighted date.</Text>}
      {draft && <Text style={{ color:colors.muted }}>Finish or discard your current workout before repeating another.</Text>}
      {data && matches.map(w => (
        <Section key={w.id} title={w.day_type}>
          <Text style={{ color:colors.muted }}>{w.duration_seconds === null ? 'Duration unavailable' : 'Duration · ' + clock(w.duration_seconds)}</Text>
          {w.activities?.map((a,i) => (
            <Text key={i} style={{ color:colors.text }}>{activityText(a)}{a.notes ? ' · ' + a.notes : ''}</Text>
          ))}
          {w.blocks.map(b => (
            <View key={b.id} className="gap-2">
              <Text className="font-bold" style={{ color:colors.text }}>{b.name}</Text>
              {b.wins.map(p => <Text key={p.label} style={{ color:colors.accent }}>
                🏆 {p.label} PR · {p.value} {p.label === 'Reps' ? 'reps' : data.unit}
              </Text>)}
              <SetList sets={b.sets} unit={data.unit} />
            </View>
          ))}
          <ShareWorkout data={historyCard(w,data.unit)} />
          <Action label={w.activities?.length ? 'Start similar workout' : 'Repeat this workout'} disabled={draft !== null || home.deleting}
            onPress={() => {
              if (!home.data) return
              start({ type:w.day_type, date:dayKey(new Date()), unit:data.unit, restSeconds:home.data.rest_seconds,
                exercises:home.data.exercises, plan:repeatPlan(w) })
              router.dismissTo('/')
              router.push('/workout')
            }} />
          <DeleteButton label="Delete workout" description={w.day_type + ' · ' + date + ' · ' + workoutText(w.sets.length,w.activities)}
            disabled={home.deleting} onConfirm={async () => {
              try { await home.removeWorkout(w.id) }
              catch { Alert.alert('Could not confirm deletion. Check your connection.') }
              retry()
            }} />
        </Section>
      ))}
    </DetailScreen>
  )
}
