import { useMemo } from 'react'
import { Link } from 'expo-router'
import { Text, View } from 'react-native'
import { useAuth } from '../lib/auth'
import { badgeKey } from '../lib/achievements'
import { collection } from '../lib/collection'
import { dayKey } from '../lib/dates'
import { useGoals } from '../lib/goalState'
import { useTheme } from '../lib/theme'
import { useTraining } from '../lib/useTraining'
import { BadgeArt } from './BadgeArt'

function Pins({ userId, ids }: { userId:string; ids:string[] }) {
  const { data, failed } = useTraining(userId,true)
  const goals = useGoals()
  const { colors } = useTheme()
  const today = dayKey(new Date())
  const pinned = useMemo(() => {
    if (!data || !goals.rows) return []
    const badges = collection(data,today,goals.rows.flatMap(g => g.completed_at ? [g.completed_at] : []))
    return ids.flatMap(id => badges.filter(b => b.earned && badgeKey(b) === id))
  },[data,goals.rows,ids,today])
  if (failed || goals.failed) return <Text style={{color:colors.muted}}>Badges unavailable</Text>
  if (!data || !goals.rows) return <Text style={{color:colors.muted}}>Loading badges…</Text>
  return <View className="flex-row flex-wrap justify-center gap-3">
    {pinned.map(b => <View key={badgeKey(b)} className="max-w-[92px] items-center">
      <BadgeArt badge={b} size={58} />
      <Text className="text-center text-xs" style={{ color:colors.text }}>{b.title}</Text>
    </View>)}
  </View>
}

export function ProfileBadges({ ids }: { ids:string[] }) {
  const { session } = useAuth()
  const { colors } = useTheme()
  return <View>
    {!!ids.length && session && <Pins ids={ids} userId={session.user.id} />}
    <Link href="/achievements" className="min-h-[44px] py-3 text-center font-semibold" style={{ color:colors.accent }}>
      {ids.length ? 'Manage featured badges ›' : 'Feature up to three badges ›'}
    </Link>
  </View>
}
