import { recoveryNotice } from '../lib/legal'
import { useRecovery } from '../lib/useRecovery'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Link } from 'expo-router'
import { Pressable, Text, View } from 'react-native'
import { readyGroups } from '../lib/recovery'
import { useTheme } from '../lib/theme'
import { useLiftHistory } from '../lib/useTraining'
import type { Exercise } from '../lib/workout'


export function Ready({ userId, exercises, split }: { userId:string; exercises:Exercise[]; split:string|null }) {
  const { lifts, failed } = useLiftHistory(userId)
  const { colors } = useTheme()
  const groups = readyGroups(useRecovery(lifts), exercises,
    split === 'Custom Split' ? 'Full Body' : split)
  return (
    <Link href="/recovery" asChild>
      <Pressable className="gap-2 rounded-3xl border p-4" style={{ backgroundColor:colors.card, borderColor:colors.border }}>
        <View className="flex-row items-center gap-2">
          <Ionicons name="pulse" size={19} color={colors.accent} />
          <Text className="flex-1 text-base font-bold" style={{ color: colors.text }}>Ready to train</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </View>
        {failed || !lifts?.length || !groups.length
          ? <Text style={{ color:colors.muted }}>{failed ? 'Unavailable · Open to retry' : !lifts ? 'Loading…'
            : !lifts.length ? 'Save a workout to start estimating recovery.' : 'No fully recovered groups yet.'}</Text>
          : groups.map(g => <Text key={g.day} style={{ color:colors.muted }}>
              <Text className="font-bold" style={{ color:colors.text }}>{g.day}  </Text>{g.names.join(', ')}
            </Text>)}
        <Text className="text-xs" style={{ color:colors.muted }}>{recoveryNotice}</Text>
      </Pressable>
    </Link>
  )
}
