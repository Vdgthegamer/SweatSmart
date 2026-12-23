import { Pressable, Text, View } from 'react-native'
import { workoutText } from '../lib/activities'
import { useSync } from '../lib/sync'
import { useTheme } from '../lib/theme'

export function SyncStatus() {
  const {pending,syncing,problem,retry} = useSync()
  const {colors} = useTheme()
  if (!pending.length && !problem) return null
  return <View className="gap-2 rounded-2xl border p-4" style={{backgroundColor:colors.card,borderColor:colors.border}}>
    <Text className="font-bold" style={{color:colors.text}}>Saved on this device · {pending.length} pending</Text>
    {pending.map(row=><Text key={row.p_id} style={{color:colors.muted}}>
      {row.p_day} · {row.p_type} · {workoutText(row.p_sets.length,row.p_activities)}
    </Text>)}
    <Text style={{color:problem ? colors.error : colors.muted}}>
      {problem || 'Sync runs automatically while the app is open. Your history and stats update after sync.'}
    </Text>
    <Pressable accessibilityRole="button" className="min-h-12 justify-center" disabled={syncing} onPress={()=>void retry()}>
      <Text className="font-bold" style={{color:colors.accent}}>{syncing ? 'Syncing…' : 'Sync now'}</Text>
    </Pressable>
  </View>
}
