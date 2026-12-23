import Ionicons from '@expo/vector-icons/Ionicons'
import { StyleSheet, Text, View } from 'react-native'
import Animated, { FadeInDown, ZoomIn, useReducedMotion } from 'react-native-reanimated'
import Svg, { Circle, G, Line } from 'react-native-svg'
import type { weeklyRecap } from '../lib/recap'
import { useTheme } from '../lib/theme'
import { Burst, CountUp } from './Celebration'
import { MuscleMap } from './MuscleMap'
import { TrainingWeek } from './TrainingWeek'

type Week = NonNullable<ReturnType<typeof weeklyRecap>>

function Rings() {
  const { ink } = useTheme()
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 340 410" preserveAspectRatio="xMidYMin slice">
        <G transform="translate(170 121)" stroke={ink.mint} fill="none">
          {[69,84,102,123,147,174,204].map((r,i)=>
            <Circle key={r} r={r} strokeOpacity={.26-i*.035} />)}
          {Array.from({length:48},(_,i)=>
            <Line key={i} transform={'rotate('+i*7.5+')'} y1={-66} y2={i%4 ? -63 : -58}
              strokeOpacity={i%4 ? .32 : .8} strokeWidth={1.5} />)}
        </G>
      </Svg>
    </View>
  )
}

export function RecapStory({ week, page }: { week:Week; page:number }) {
  const { ink } = useTheme()
  const reduced = useReducedMotion()
  const { count, days, card, goal, activities } = week
  const best = card.records.at(-1)
  const slides = [
    ['barbell', 'Workouts logged', count, [...new Set(card.lines.map(l => l.name))].slice(0,4).join(' · ')],
    ['calendar', 'Days you trained', days.length, goal ? (days.length>=goal ? 'Weekly goal reached!' : 'Weekly goal · ' + goal + ' days') : 'Every day counts.'],
    ['flash', card.sets ? 'Reps completed' : 'Active minutes', card.reps || card.minutes,
      card.sets ? card.sets+' sets' + (card.minutes ? ' · '+card.minutes+' min of activities' : '') : activities.map(a=>a.name).join(' · ')],
    ['body', card.groups.length ? 'Muscles trained' : 'Activities', card.groups.length || activities.length,
      card.groups.length ? card.groups.slice(0,3).join(' · ') : activities.map(a=>a.name+' · '+a.minutes+' min').join('\n')],
    ['trophy', 'Personal records', card.records.length, best ? best.name+' · '+best.metric+' · '+best.value+' '+best.suffix : 'Keep showing up. Every session builds your baseline.'],
  ] as const
  const [icon, title, value, detail] = slides[page]
  return (
    <Animated.View entering={reduced ? undefined : FadeInDown.duration(280)} style={{gap:16}}>
      <View className="items-center gap-3 overflow-hidden rounded-3xl px-5 py-7" style={{backgroundColor:ink.forest}}>
        <Rings />
        <Text className="text-xs font-bold uppercase tracking-widest" style={{color:ink.mint}}>SweatSmart   /   0{page+1}</Text>
        <Animated.View entering={reduced ? undefined : ZoomIn.duration(380)}
          style={{height:104,width:104,alignItems:'center',justifyContent:'center',borderRadius:52,
            backgroundColor:ink.shadow,borderColor:ink.mint,borderWidth:2,marginVertical:14}}>
          <Ionicons name={icon} size={55} color={ink.mint} />
        </Animated.View>
        <CountUp value={value} featured />
        <Text className="text-center text-2xl font-bold" style={{color:ink.white}}>{title}</Text>
        <Text className="text-center text-base font-semibold" style={{color:ink.soft}}>{detail}</Text>
        {page===4 && !!best && <Burst kind="confetti" />}
      </View>
      {page===1 && <TrainingWeek days={days} today={days.at(-1)!} goal={goal} historical />}
      {page===3 && !!card.groups.length && <MuscleMap counts={week.map.counts} peak={week.map.peak} />}
    </Animated.View>
  )
}
