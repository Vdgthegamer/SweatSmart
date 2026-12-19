import Ionicons from '@expo/vector-icons/Ionicons'
import { type ComponentProps, type ReactNode } from 'react'
import { StyleSheet, Switch, Text, useWindowDimensions, View } from 'react-native'
import { useTheme } from '../lib/theme'

export function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useTheme()
  return (
    <View className="gap-2">
      <Text accessibilityRole="header" className="pl-1 text-xs font-bold uppercase tracking-widest" style={{ color: colors.muted }}>
        {title}
      </Text>
      <View className="overflow-hidden rounded-2xl border" style={{ backgroundColor: colors.card, borderColor: colors.border }}>
        {children}
      </View>
    </View>
  )
}

export function AccountHeader({ email }: { email: string }) {
  const { colors } = useTheme()
  return (
    <View className="flex-row items-center gap-3 p-4" style={{ backgroundColor: colors.accent + '0D' }}>
      <View className="h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: colors.accent }}>
        <Text accessible={false} className="text-xl font-bold" style={{ color: colors.onAccent }}>
          {Array.from(email)[0]?.toUpperCase()}
        </Text>
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="text-sm" style={{ color: colors.muted }}>Signed in as</Text>
        <Text selectable className="text-base font-semibold" style={{ color: colors.text }}>{email}</Text>
      </View>
    </View>
  )
}

export type SettingIcon = ComponentProps<typeof Ionicons>['name']

export function SettingRow({ icon, label, divider, children }: {
  icon: SettingIcon; label: string; divider?: boolean; children: ReactNode
}) {
  const { colors } = useTheme()
  const { width, fontScale } = useWindowDimensions()
  const stacked = width / fontScale < 350
  return (
    <View className="mx-4 min-h-14 flex-row items-center gap-3 py-2.5"
      style={{ borderTopWidth: divider ? StyleSheet.hairlineWidth : 0, borderColor: colors.border }}>
      <View className="h-8 w-8 items-center justify-center rounded-xl" style={{ backgroundColor: colors.accent + '15' }}>
        <Ionicons name={icon} color={colors.accent} size={19} />
      </View>
      <View className="flex-1" style={{ flexDirection: stacked ? 'column' : 'row',
        alignItems: stacked ? 'flex-start' : 'center', gap: stacked ? 4 : 8 }}>
        <Text className="text-base" style={{ color: colors.text, flexGrow: 1, flexShrink: 1 }}>{label}</Text>
        {children}
      </View>
    </View>
  )
}

export function Appearance({ disabled }: { disabled: boolean }) {
  const { colors, dark, toggle } = useTheme()
  return (
    <SettingsGroup title="Appearance">
      <SettingRow icon={dark ? 'moon-outline' : 'sunny-outline'} label="Dark mode">
        <Switch accessibilityLabel="Dark mode" value={dark} onValueChange={toggle} disabled={disabled}
          trackColor={{ false: colors.border, true: colors.accent }} thumbColor={colors.onAccent} />
      </SettingRow>
    </SettingsGroup>
  )
}
