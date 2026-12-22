import Animated, { ZoomIn } from 'react-native-reanimated'
import { useMemo } from 'react'
import { Link } from 'expo-router'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, Text, View, useWindowDimensions } from 'react-native'
import { useAuth } from '../lib/auth'
import { badgeKey, type Badge } from '../lib/achievements'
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
  if (failed || goals.failed) return <Text style={{ color:colors.muted }}>Badges unavailable</Text>
  if (!data || !goals.rows) return <Text style={{ color:colors.muted }}>Loading badges…</Text>
  return <BadgeShelf badges={pinned} />
}

function BadgeShelf({ badges }: { badges: Badge[] }) {
  const { colors } = useTheme()
  const { width, fontScale } = useWindowDimensions()
  if (!badges.length) return (
    <Text style={{ color:colors.muted }} className="text-sm">Choose up to three earned badges to display here.</Text>
  )

  // Keep the badge artwork aligned even when titles use different numbers of lines.
  const stacked = badges.length === 1 || (width - 88) / (fontScale * badges.length) < 83
  return (
    <View className={stacked ? 'gap-3' : 'flex-row'}>
      {badges.map((badge, index) => (
        <View key={badgeKey(badge)} accessible accessibilityLabel={badge.title + ', ' + badge.tier}
          className={stacked ? 'flex-row items-center gap-3' : 'flex-1 items-center gap-2 px-1'}>
          <Animated.View entering={ZoomIn.delay(index * 65).springify().damping(14)}>
            <BadgeArt badge={badge} size={stacked ? 54 : 64} />
          </Animated.View>
          <View className={stacked ? 'flex-1 gap-1' : 'w-full'}>
            <Text className="text-sm font-semibold"
              style={{ color:colors.text, textAlign:stacked ? 'left' : 'center' }}>{badge.title}</Text>
            {stacked && <Text className="text-xs" style={{ color:colors.muted }}>{badge.tier}</Text>}
          </View>
        </View>
      ))}
    </View>
  )
}

export function ProfileBadges({ ids }: { ids:string[] }) {
  const { session } = useAuth()
  const { colors } = useTheme()
  return (
    <View className="my-2 rounded-2xl px-3 pb-4 pt-1" style={{ backgroundColor:colors.accent + '0D' }}>
      <Link href="/achievements" asChild>
        <Pressable accessibilityRole="link" accessibilityLabel="Manage featured badges"
          className="mb-1 min-h-[48px] flex-row items-center gap-2 active:opacity-60">
          <Ionicons name="ribbon-outline" size={19} color={colors.accent} />
          <Text className="flex-1 font-bold" style={{ color:colors.text }}>Featured badges</Text>
          <Text className="shrink font-semibold" style={{ color:colors.accent }}>{ids.length ? 'Manage' : 'Choose'}</Text>
          <Ionicons name="chevron-forward" size={15} color={colors.accent} />
        </Pressable>
      </Link>
      {ids.length && session ? <Pins ids={ids} userId={session.user.id} /> : <BadgeShelf badges={[]} />}
    </View>
  )
}
