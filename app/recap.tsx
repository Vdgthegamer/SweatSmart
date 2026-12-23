import Ionicons from '@expo/vector-icons/Ionicons'
import { useMemo, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import Animated, { FadeInDown, ZoomIn, useReducedMotion } from 'react-native-reanimated'
import { Burst, CountUp } from '../components/Celebration'
import { DetailScreen } from '../components/DetailScreen'
import { MuscleMap } from '../components/MuscleMap'
import { TrainingWeek } from '../components/TrainingWeek'
import { ShareWorkout } from '../components/share/ShareWorkout'
import { useAuth } from '../lib/auth'
import { dayKey, localDate } from '../lib/dates'
import { weekBounds, weeklyRecap } from '../lib/recap'
import { useTheme } from '../lib/theme'
import { useTraining } from '../lib/useTraining'

function Story({ week, page }: { week: NonNullable<ReturnType<typeof weeklyRecap>>; page:number }) {
  const { colors, ink } = useTheme()
  const reduced = useReducedMotion()
  const { count, days, card, goal, activities } = week
  const goalMet = goal && days.length >= goal
  const best = card.records.at(-1)
  const slides = [
    ['barbell', 'Workouts logged', count, [...new Set(card.lines.map(l => l.name))].slice(0,4).join(' · ')],
    ['calendar', 'Days you trained', days.length, goal ? (goalMet ? 'Weekly goal reached!' : 'Weekly goal · ' + goal + ' days') : 'Every day counts.'],
    ['flash', card.sets ? 'Reps completed' : 'Active minutes', card.reps || card.minutes,
      card.sets ? card.sets+' sets' + (card.minutes ? ' · '+card.minutes+' min of activities' : '') : activities.map(a=>a.name).join(' · ')],
    ['body', card.groups.length ? 'Muscles trained' : 'Activities', card.groups.length || activities.length,
      card.groups.length ? card.groups.slice(0,3).join(' · ') : activities.map(a=>a.name+' · '+a.minutes+' min').join('\n')],
    ['trophy', 'Personal records', card.records.length, best ? best.name+' · '+best.metric+' · '+best.value+' '+best.suffix : 'Keep showing up. Every session builds your baseline.'],
  ] as const
  const [icon, title, value, detail] = slides[page]
  return (
    <Animated.View entering={reduced ? undefined : FadeInDown.duration(300)} className="gap-3">
      <View className="items-center gap-4 overflow-hidden rounded-3xl px-5 py-7" style={{backgroundColor:ink.forest}}>
        <Text className="text-xs font-bold uppercase tracking-widest" style={{color:ink.mint}}>SweatSmart   /   0{page+1}</Text>
        <Animated.View entering={reduced ? undefined : ZoomIn.duration(440)}
          className="h-32 w-32 items-center justify-center rounded-full border-4" style={{backgroundColor:ink.shadow,borderColor:ink.mint}}>
          <Ionicons name={icon} size={64} color={ink.mint} />
        </Animated.View>
        <Text className="text-center text-2xl font-bold" style={{color:ink.white}}>{title}</Text>
        <View className="min-w-28 rounded-3xl px-5 py-3" style={{backgroundColor:colors.card}}><CountUp value={value} /></View>
        <Text className="text-center text-base font-semibold" style={{color:ink.soft}}>{detail}</Text>
        {page===4 && !!best && <Burst kind="confetti" />}
      </View>
      {page===1 && <TrainingWeek days={days} today={days.at(-1)!} goal={goal} title="Training days" />}
      {page===3 && !!card.groups.length && <MuscleMap counts={week.map.counts} peak={week.map.peak} />}
    </Animated.View>
  )
}

export default function Recap() {
  const { colors } = useTheme()
  const { data, failed, retry } = useTraining(useAuth().session!.user.id)
  const [today] = useState(() => dayKey(new Date()))
  const [offset, setOffset] = useState(-1)
  const [page, turn] = useState(0)
  const { start, end } = weekBounds(today, offset)
  const week = useMemo(() => data && weeklyRecap(data,today,offset), [data,today,offset])
  function change(n:number) { setOffset(offset+n); turn(0) }
  const format = (key:string) => localDate(key).toLocaleDateString('en-GB',{day:'numeric', month:'short', year:'numeric'})
  return (
    <DetailScreen title="Your week in sweat" loading={!data} failed={failed} retry={retry}>
      <View className="flex-row items-center">
        <Pressable accessibilityRole="button" accessibilityLabel="Previous week" className="h-12 w-12 items-center justify-center" onPress={()=>change(-1)}>
          <Ionicons name="chevron-back" size={24} color={colors.accent} />
        </Pressable>
        <Text className="flex-1 text-center font-bold" style={{color:colors.text}}>{format(start)} – {format(end)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next week" disabled={!offset} className="h-12 w-12 items-center justify-center" onPress={()=>change(1)}>
          <Ionicons name="chevron-forward" size={24} color={offset ? colors.accent : colors.border} />
        </Pressable>
      </View>
      {!week ? <Text style={{color:colors.muted}}>No sessions this week. Pick another week to see your recap.</Text> : <>
        <View className="flex-row gap-2">
          {[0,1,2,3,4].map(i=><View key={i} className="h-1 flex-1 rounded-full" style={{backgroundColor:i<=page ? colors.accent : colors.border}} />)}
        </View>
        <Story key={start+page} week={week} page={page} />
        <View className="flex-row items-center justify-between">
          <Pressable accessibilityRole="button" className="min-h-12 justify-center px-3" disabled={!page} onPress={()=>turn(page-1)}>
            <Text style={{color:page ? colors.accent : colors.muted}}>‹ Previous</Text>
          </Pressable>
          <Pressable accessibilityRole="button" className="min-h-12 justify-center rounded-xl px-6" style={{backgroundColor:colors.accent}} onPress={()=>turn((page+1)%5)}>
            <Text className="font-bold" style={{color:colors.onAccent}}>{page===4 ? 'Replay' : 'Next ›'}</Text>
          </Pressable>
        </View>
        <ShareWorkout data={week.card} label="Share weekly recap" />
      </>}
    </DetailScreen>
  )
}
