import Ionicons from '@expo/vector-icons/Ionicons'
import { useMemo, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { DetailScreen } from '../components/DetailScreen'
import { RecapStory } from '../components/RecapStory'
import { timeline } from '../lib/history'
import { ShareWorkout } from '../components/share/ShareWorkout'
import { useAuth } from '../lib/auth'
import { dayKey, localDate } from '../lib/dates'
import { weekBounds, weeklyRecap } from '../lib/recap'
import { useTheme } from '../lib/theme'
import { useTraining } from '../lib/useTraining'

export default function Recap() {
  const { colors } = useTheme()
  const { data, failed, retry } = useTraining(useAuth().session!.user.id)
  const [today] = useState(() => dayKey(new Date()))
  const [offset, setOffset] = useState(-1)
  const [page, turn] = useState(0)
  const { start, end } = weekBounds(today, offset)
  const sessions = useMemo(() => data && timeline(data.workouts,data.lifts,data.unit), [data])
  const week = useMemo(() => data && weeklyRecap(data,today,offset,sessions), [data,today,offset,sessions])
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
        <RecapStory key={start+page} week={week} page={page} />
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
