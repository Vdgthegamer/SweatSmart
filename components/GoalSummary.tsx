import { ProgressFill } from './Motion'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Link } from 'expo-router'
import { Pressable, Text, View } from 'react-native'
import { goalName, goalProgress, type Goal } from '../lib/goals'
import { useGoals } from '../lib/goalState'
import { useTheme } from '../lib/theme'
import { displayWeight, type Unit } from '../lib/weight'

export function GoalBar({ goal, unit }: { goal: Goal; unit: Unit }) {
  const { colors } = useTheme()
  const progress = goalProgress(goal)
  return (
    <View className="gap-2">
      <Text className="font-bold" style={{ color: colors.text }}>{goalName(goal)}</Text>
      <Text style={{ color: colors.muted }}>
        {displayWeight(goal.current_kg,unit) || '—'} → {displayWeight(goal.target_kg,unit)} {unit} · {progress}%
        {goal.completed_at ? ' ✓' : goal.target_date ? ' · By ' + goal.target_date : ''}
      </Text>
      <View className="h-2 overflow-hidden rounded-full" style={{ backgroundColor: colors.border }}>
        <ProgressFill fraction={progress / 100} />
      </View>
    </View>
  )
}

export function GoalSummary({ unit }: { unit?: Unit }) {
  const { colors } = useTheme()
  const { rows, failed } = useGoals()
  const goal = rows?.find(g => !g.completed_at) ?? rows?.[0]
  return (
    <Link href="/goals" asChild>
      <Pressable className="gap-3 rounded-3xl border p-4" style={{ backgroundColor: colors.card, borderColor: colors.border }}>
        <View className="flex-row items-center gap-2">
          <Ionicons name="flag" size={19} color={colors.gold} />
          <Text className="flex-1 text-base font-bold" style={{ color: colors.text }}>Goals</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </View>
        {failed || !rows || !unit || !goal
          ? <Text style={{ color: colors.muted }}>{failed ? 'Couldn’t load goals · Open to retry' : !rows ? 'Loading…' : !unit ? 'View your goals' : 'Set a strength or bodyweight target'}</Text>
          : <GoalBar goal={goal} unit={unit} />}
      </Pressable>
    </Link>
  )
}
