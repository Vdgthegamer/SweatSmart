import { useCompactLayout } from '../lib/useCompactLayout'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Text, View } from 'react-native'
import type { Badge } from '../lib/achievements'
import { localDate } from '../lib/dates'
import { useTheme } from '../lib/theme'
import { AchievementBadge } from './AchievementBadge'

export function BadgeCard({ badge }: { badge: Badge }) {
  const compact = useCompactLayout()
  const { colors } = useTheme()
  const { title, description, earned, metric, progress, target } = badge
  return (
    <View className={compact ? "gap-3 rounded-2xl border p-4" : "flex-row items-center gap-2 rounded-2xl border py-4 pl-2 pr-4"}
      style={{ backgroundColor: colors.card, borderColor: colors.border }}>
      <AchievementBadge metric={metric} tier={badge.tier} earned={earned} />
      <View className={compact ? "gap-1" : "flex-1 gap-1"}>
        <Text className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.muted }}>
          {badge.tier} · {metric === 'weeks' ? 'Weekly streak' : metric}
        </Text>
        <View className="flex-row items-center gap-2">
          <Text className="flex-1 text-lg font-bold" style={{ color: colors.text }}>{title}</Text>
          <Ionicons name={earned ? 'checkmark-circle' : 'lock-closed-outline'} size={19}
            color={earned ? colors.accent : colors.muted} />
        </View>
        <Text style={{ color: colors.muted }}>{description}</Text>
        {earned ? (
          <Text className="mt-1 font-semibold" style={{ color: colors.accent }}>
            Earned {localDate(earned).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </Text>
        ) : (
          <View className="mt-2 flex-row items-center gap-3">
            <View className="h-2 flex-1 rounded-full" style={{ backgroundColor: colors.border }}>
              <View className="h-full rounded-full" style={{ backgroundColor: colors.accent, width: `${100 * progress / target}%` }} />
            </View>
            <Text className="text-xs font-semibold" style={{ color: colors.muted }}>
              {metric === 'weeks' ? 'Best ' : ''}{progress} / {target}
            </Text>
          </View>
        )}
      </View>
    </View>
  )
}
