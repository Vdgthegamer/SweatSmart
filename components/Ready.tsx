import { useRecovery } from '../lib/useRecovery'
import { Link } from 'expo-router'
import { Pressable, Text } from 'react-native'
import { readyGroups } from '../lib/recovery'
import { useTheme } from '../lib/theme'
import { useTraining } from '../lib/useTraining'
import type { Exercise } from '../lib/workout'

export const disclaimer = 'Approximate estimates only. This isn’t medical advice.'

export function Ready({ userId, exercises, split }: { userId:string; exercises:Exercise[]; split:string|null }) {
  const { data, failed } = useTraining(userId)
  const { colors } = useTheme()
  const groups = readyGroups(useRecovery(data?.lifts), exercises,
    split === 'Custom Split' ? 'Full Body' : split)
  return (
    <Link href="/recovery" asChild>
      <Pressable className="gap-2 rounded-3xl border p-4" style={{ backgroundColor:colors.card, borderColor:colors.border }}>
        <Text className="text-base font-bold" style={{ color:colors.accent }}>Ready to train ›</Text>
        {failed || !data?.lifts.length || !groups.length
          ? <Text style={{ color:colors.muted }}>{failed ? 'Unavailable · Open to retry' : !data ? 'Loading…'
            : !data.lifts.length ? 'Save a workout to start estimating recovery.' : 'No fully recovered groups yet.'}</Text>
          : groups.map(g => <Text key={g.day} style={{ color:colors.text }}>{g.day} · {g.names.join(', ')}</Text>)}
        <Text className="text-xs" style={{ color:colors.muted }}>{disclaimer}</Text>
      </Pressable>
    </Link>
  )
}
