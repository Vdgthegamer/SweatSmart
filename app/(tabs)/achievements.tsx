import Ionicons from '@expo/vector-icons/Ionicons'
import { useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Action } from '../../components/Action'
import { BadgeCard } from '../../components/BadgeCard'
import { achievements } from '../../lib/achievements'
import { useAuth } from '../../lib/auth'
import { dayKey } from '../../lib/dates'
import { useTheme } from '../../lib/theme'
import { useTraining } from '../../lib/useTraining'

export default function Achievements() {
  const { session } = useAuth()
  return session ? <Collection key={session.user.id} userId={session.user.id} /> : null
}

const filters = ['All', 'Earned', 'Locked'] as const

function Collection({ userId }: { userId: string }) {
  const { colors } = useTheme()
  const { data, failed, retry } = useTraining(userId)
  const [filter, setFilter] = useState<typeof filters[number]>('All')
  const today = dayKey(new Date())
  const badges = useMemo(() => data ? achievements(data, today) : [], [data, today])
  const earned = badges.filter(b => b.earned).sort((a, b) => (b.earned ?? '').localeCompare(a.earned ?? ''))
  const locked = badges.filter(b => !b.earned).sort((a, b) => b.progress / b.target - a.progress / a.target)
  const visible = filter === 'All' ? badges : filter === 'Earned' ? earned : locked

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerClassName="gap-4 px-5 py-6">
        <Text accessibilityRole="header" className="text-3xl font-bold" style={{ color: colors.text }}>Achievements</Text>
        {failed ? (
          <>
            <Text style={{ color: colors.error }}>Could not load your workouts. Check your connection and try again.</Text>
            <Action label="Retry" disabled={false} onPress={retry} />
          </>
        ) : !data ? (
          <ActivityIndicator accessibilityLabel="Loading achievements" color={colors.accent} />
        ) : (
          <>
            <View className="flex-row items-center gap-4 rounded-2xl p-5" style={{ backgroundColor: colors.accent }}>
              <Ionicons name="trophy" size={44} color={colors.onAccent} />
              <View className="flex-1 gap-1">
                <Text className="text-xl font-bold" style={{ color: colors.onAccent }}>
                  {earned.length} of {badges.length} earned
                </Text>
                <Text style={{ color: colors.onAccent }}>
                  {locked.length ? `Up next · ${locked[0].title}` : 'You earned every badge!'}
                </Text>
              </View>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {filters.map(option => (
                <Pressable key={option} accessibilityRole="button" accessibilityState={{ selected: filter === option }}
                  onPress={() => setFilter(option)} className="min-h-[44px] min-w-[70px] grow items-center px-3 py-2 justify-center rounded-full border"
                  style={{ backgroundColor: filter === option ? colors.accent : colors.card,
                    borderColor: filter === option ? colors.accent : colors.border }}>
                  <Text className="font-semibold" style={{ color: filter === option ? colors.onAccent : colors.text }}>{option}</Text>
                </Pressable>
              ))}
            </View>
            {!visible.length && (
              <Text style={{ color: colors.text }}>
                {filter === 'Earned' ? 'Save a workout from Home to earn your first badge.' : 'No locked badges left.'}
              </Text>
            )}
            {visible.map(badge => <BadgeCard key={badge.title} badge={badge} />)}
            <Text style={{ color: colors.muted }}>
              Badges reflect your saved workouts. Deleting a workout can change your progress. Weeks run Sunday to Saturday.
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
