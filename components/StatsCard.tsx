import { Disclosure, DisclosureArrow } from './Disclosure'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Link } from 'expo-router'
import { useState, type ComponentProps, type ReactNode } from 'react'
import { Keyboard, Pressable, Text, View } from 'react-native'
import { useTheme } from '../lib/theme'

type Heading = {
  title: string
  icon: ComponentProps<typeof Ionicons>['name']
  summary: string
}

function RowHeading({ title, icon, summary, expanded }: Heading & { expanded?: boolean }) {
  const { colors, accent } = useTheme()
  const tints: Partial<Record<Heading['icon'], string>> = {
    'trophy-outline': colors.gold, 'body-outline': colors.violet,
    'heart-outline': colors.coral, 'scale-outline': colors.support,
  }
  const tint = accent === 'Monochrome' ? colors.accent : (tints[icon] ?? colors.accent)
  return (
    <View className="flex-row items-center gap-3 py-4">
      <View className="h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: tint + '1B' }}>
        <Ionicons name={icon} size={22} color={tint} />
      </View>
      <View className="flex-1 gap-1">
        <Text className="text-base font-bold" style={{ color: colors.text }}>{title}</Text>
        <Text className="text-sm" style={{ color: colors.muted }}>{summary}</Text>
      </View>
      {expanded === undefined
        ? <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        : <DisclosureArrow open={expanded} />}
    </View>
  )
}

export function RecordsLink({ summary }: { summary: string }) {
  return (
    <Link href="/records" asChild>
      <Pressable accessibilityRole="link" className="active:opacity-60">
        <RowHeading title="Personal records" icon="trophy-outline" summary={summary} />
      </Pressable>
    </Link>
  )
}

export function StatsCard({ children, ...heading }: Heading & { children: ReactNode }) {
  const { colors } = useTheme()
  const [expanded, setExpanded] = useState(false)
  return (
    <View className="border-t" style={{ borderColor: colors.border }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
        className="active:opacity-60" onPress={() => {
          Keyboard.dismiss()
          setExpanded(open => !open)
        }}>
        <RowHeading {...heading} expanded={expanded} />
      </Pressable>
      <Disclosure open={expanded}>
        <View className="gap-4 pb-5 pt-1">{children}</View>
      </Disclosure>
    </View>
  )
}
