import { PageTitle, Score, Track } from '../../components/Brand'
import { BadgeArt } from '../../components/BadgeArt'
import { useCompactLayout } from '../../lib/useCompactLayout'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, FlatList, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Action } from '../../components/Action'
import { BadgeCard } from '../../components/BadgeCard'
import { Showcase } from '../../components/Showcase'
import { useGoals } from '../../lib/goalState'
import { collection } from '../../lib/collection'
import { badgeKey } from '../../lib/achievements'
import { useAuth } from '../../lib/auth'
import { dayKey } from '../../lib/dates'
import { useTheme, cardInk } from '../../lib/theme'
import { useTraining } from '../../lib/useTraining'

export default function Achievements() {
  const { session } = useAuth()
  return session ? <Collection key={session.user.id} userId={session.user.id} /> : null
}

const filters = ['All', 'Earned', 'Locked'] as const

function Collection({ userId }: { userId: string }) {
  const { colors, ink } = useTheme()
  const compact = useCompactLayout()
  const { data, failed, retry } = useTraining(userId, true)
  const goals = useGoals()
  const [filter, setFilter] = useState<typeof filters[number]>('All')
  const today = dayKey(new Date())
  const badges = useMemo(() => data && goals.rows ? collection(data, today, goals.rows.flatMap(g => g.completed_at ? [g.completed_at] : [])) : [], [data, goals.rows, today])
  const earned = badges.filter(b => b.earned).sort((a, b) => (b.earned ?? '').localeCompare(a.earned ?? ''))
  const locked = badges.filter(b => !b.earned).sort((a, b) => b.progress / b.target - a.progress / a.target)
  const next = locked.find(b => !b.secret)
  const visible = filter === 'All' ? badges : filter === 'Earned' ? earned : locked

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList contentContainerClassName="gap-4 px-5 py-6" data={failed || goals.failed ? [] : visible}
        keyExtractor={badgeKey} renderItem={({item}) => <BadgeCard badge={item} />}
        ListHeaderComponent={<View className="gap-4">
        <PageTitle title="Achievements" />
        {failed || goals.failed ? (
          <>
            <Text style={{ color: colors.error }}>Could not load your workouts. Check your connection and try again.</Text>
            <Action label="Retry" disabled={false} onPress={() => { retry(); void goals.reload() }} />
          </>
        ) : !data || !goals.rows ? (
          <ActivityIndicator accessibilityLabel="Loading achievements" color={colors.accent} />
        ) : (
          <>
            <View className="flex-row items-center gap-2 overflow-hidden rounded-3xl p-5" style={{ backgroundColor: ink.forest }}>
              <Track />
              <View className="flex-1 gap-1">
                <Score label="Badges earned" value={earned.length} total={badges.length} tint={cardInk.gold} />
                <Text className="font-medium" style={{ color: ink.white }}>
                  {next ? `Up next · ${next.title}` : locked.length ? 'Secret badges remain' : 'You earned every badge!'}
                </Text>
              </View>
              {earned[0] ? (
                <View accessible accessibilityLabel={'Latest badge: ' + earned[0].title} style={{ transform: [{ rotate: '9deg' }] }}>
                  <BadgeArt badge={earned[0]} size={compact ? 78 : 110} />
                </View>
              ) : <Ionicons name="trophy" size={compact ? 60 : 84} color={cardInk.gold} />}
            </View>
            <Showcase key={JSON.stringify(data.featured_badges)} earned={earned} initial={data.featured_badges ?? []} />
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
          </>
        )}
        </View>}
        ListFooterComponent={<Text style={{ color: colors.muted }}>
          Progress reflects saved workouts, completed goals and your current weekly target. Weeks start on Sunday.
        </Text>} />
    </SafeAreaView>
  )
}
