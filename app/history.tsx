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
import { consistency } from '../lib/consistency'
import { calendarDay } from '../lib/schedule'
import { useRoutineSchedule } from '../lib/useRoutineSchedule'
import { dayKey, localDate } from '../lib/dates'
import { repeatPlan, timeline } from '../lib/history'
import { useTheme } from '../lib/theme'
import { useTraining } from '../lib/useTraining'
import { useWorkoutHome } from '../lib/useWorkoutHome'
import { clock } from '../lib/workoutSession'

export default function History() {
  const id = useAuth().session!.user.id
  const { colors } = useTheme()
  const { data, failed, retry } = useTraining(id,false,true)
  const schedule = useRoutineSchedule(id)
  const today = dayKey(new Date())
  const plans = schedule.failed || schedule.scheduleError ? undefined : schedule.rows && schedule.week && new Map(
    schedule.week.map(row => [row.weekday,row.template ?? schedule.rows?.find(r=>r.id===row.routine_id)?.name ?? 'Unavailable']))
  const home = useWorkoutHome(id)
  const { draft, start } = useActiveWorkout()
  const router = useRouter()
  const [date, select] = useState(() => dayKey(new Date()))
  const list = useMemo(() => data ? timeline(data.workouts,data.lifts,data.unit) : [], [data])
  const matches = list.filter(w => w.performed_on === date)
  const status = data && consistency(data.days,today,data.goal ?? 1).status(date)
  const day = calendarDay(date,today,false,plans?.get(localDate(date).getDay()))
  return (
    <DetailScreen title="Workout calendar" failed={failed || !!home.error} loading={!data || !home.data}
      retry={() => { retry(); home.reload() }}>
      {data && <Consistency days={data.days} goal={data.goal ?? 1} plans={plans} selected={date} onSelect={select} />}
      <Text className="text-lg font-bold" style={{ color:colors.text }}>
        {localDate(date).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
      </Text>
      {(schedule.failed || schedule.scheduleError) ? <Action disabled={false} label="Reload schedule" onPress={schedule.reload} />
        : date >= today && plans && (!matches.length || day.startsWith('Scheduled')) ?
          <Text style={{color:colors.support}}>{day}</Text> : null}
      {!matches.length && date < today && <Text style={{color:colors.muted}}>
        {status === 'rest' ? 'Rest day' : 'No workouts logged.'}
      </Text>}
      {draft && <Text style={{ color:colors.muted }}>Finish or discard your current workout before repeating another.</Text>}
      {data && matches.map(w => (
        <Section key={w.id} title={w.day_type}>
          <Text style={{ color:colors.muted }}>{w.duration_seconds === null ? 'Duration unavailable' : 'Duration · ' + clock(w.duration_seconds)}</Text>
          {!!w.session_note && <Text selectable style={{color:colors.muted}}>Workout note · {w.session_note}</Text>}
          {w.activities?.map((a,i) => (
            <Text key={i} style={{ color:colors.text }}>{activityText(a)}{a.notes ? ' · ' + a.notes : ''}</Text>
          ))}
          {w.blocks.map(b => (
            <View key={b.id} className="gap-2">
              <Text className="font-bold" style={{ color:colors.text }}>{b.name}</Text>
              {b.wins.map(p => <Text key={p.label} style={{ color:colors.accent }}>
                🏆 {p.label} PR · {p.value} {p.label === 'Reps' ? 'reps' : data.unit}
              </Text>)}
              {!!w.exercise_notes?.[b.id] && <Text selectable style={{color:colors.muted}}>Note · {w.exercise_notes[b.id]}</Text>}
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
