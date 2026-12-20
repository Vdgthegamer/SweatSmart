import { useCompactLayout } from '../lib/useCompactLayout'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Text, View } from 'react-native'
import { rarity, type Badge } from '../lib/achievements'
import { localDate } from '../lib/dates'
import { useTheme } from '../lib/theme'
import { BadgeArt } from './BadgeArt'

export function BadgeCard({ badge }: { badge: Badge }) {
  const compact = useCompactLayout()
  const { colors } = useTheme()
  const { title, description, earned, metric, progress, target } = badge
  const hidden = badge.secret && !earned
  return (
    <View className={compact ? "gap-3 rounded-2xl border p-4" : "flex-row items-center gap-2 rounded-2xl border py-4 pl-2 pr-4"}
      style={{ backgroundColor: colors.card, borderColor: colors.border }}>
      <BadgeArt badge={badge} />
      <View className={compact ? "gap-1" : "flex-1 gap-1"}>
        <Text className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.muted }}>
          {badge.tier}{badge.tier !== 'Legendary' && ' · ' + rarity[badge.tier]}
        </Text>
        <View className="flex-row items-center gap-2">
          <Text className="flex-1 text-lg font-bold" style={{ color: colors.text }}>{hidden ? 'Secret achievement' : title}</Text>
          <Ionicons name={earned ? 'checkmark-circle' : 'lock-closed-outline'} size={19}
            color={earned ? colors.accent : colors.muted} />
        </View>
        <Text style={{ color: colors.muted }}>{hidden ? 'Keep training to reveal this badge.' : description}</Text>
        {earned ? (
          <Text className="mt-1 font-semibold" style={{ color: colors.accent }}>
            Earned {localDate(earned).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </Text>
        ) : hidden ? null : (
          <View className="mt-2 flex-row flex-wrap items-center gap-3">
            <View className="h-2 min-w-[48px] flex-1 rounded-full" style={{ backgroundColor: colors.border }}>
              <View className="h-full rounded-full" style={{ backgroundColor: colors.accent, width: `${100 * progress / target}%` }} />
            </View>
            <Text className="text-xs font-semibold" style={{ color: colors.muted }}>
              {metric === 'weeks' ? 'Best ' : ''}{progress.toLocaleString()} / {target.toLocaleString()}
            </Text>
          </View>
        )}
      </View>
    </View>
  )
}
