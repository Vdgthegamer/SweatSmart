import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '../lib/theme'
import { SettingRow, type SettingIcon } from './SettingsGroup'

type Props<T extends string | number> = {
  label: string
  icon: SettingIcon
  value: T | null
  options: readonly T[]
  format?: (value: T) => string
  onSelect: (value: T) => void
  editing: boolean
  disabled: boolean
  divider?: boolean
}

export function SettingChoice<T extends string | number>({
  label, icon, value, options, format = String, onSelect, editing, disabled, divider,
}: Props<T>) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const [open, setOpen] = useState(false)
  const display = value === null ? 'Not set' : format(value)
  const close = () => setOpen(false)
  const row = (
    <SettingRow icon={icon} label={label} divider={divider}>
      <View className="flex-row items-center gap-1" style={{ flexShrink: 1 }}>
        <Text className="shrink text-right font-semibold" style={{ color: editing ? colors.accent : colors.muted }}>
          {display}
        </Text>
        {editing && <Ionicons name="chevron-forward" size={16} color={colors.accent} />}
      </View>
    </SettingRow>
  )
  if (!editing) return row
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={label + ', ' + display} disabled={disabled}
        onPress={() => setOpen(true)} className="active:opacity-60">
        {row}
      </Pressable>
      {open && (
        <Modal transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
          <View className="flex-1 justify-end" style={{ backgroundColor: colors.scrim }}>
            <Pressable accessibilityLabel="Dismiss" accessibilityRole="button" onPress={close} className="flex-1" />
            <View accessibilityViewIsModal className="rounded-t-3xl px-5 pt-3"
              style={{ backgroundColor: colors.card, paddingBottom: Math.max(insets.bottom, 16), maxHeight: '85%' }}>
              <View className="mb-3 flex-row items-center justify-between gap-3">
                <Text accessibilityRole="header" className="flex-1 text-xl font-bold" style={{ color: colors.text }}>{label}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close}
                  className="h-[44px] w-[44px] items-center justify-center rounded-full" style={{ backgroundColor: colors.background }}>
                  <Ionicons name="close" size={23} color={colors.muted} />
                </Pressable>
              </View>
              <ScrollView contentContainerClassName="gap-1" style={{ flexShrink: 1 }}>
                {options.map(option => {
                  const selected = option === value
                  return (
                    <Pressable key={option} accessibilityRole="radio" accessibilityState={{ checked: selected }}
                      onPress={() => { onSelect(option); close() }}
                      className="min-h-[44px] flex-row items-center gap-3 rounded-xl px-4 py-3 active:opacity-60"
                      style={{ backgroundColor: selected ? colors.accent + '18' : colors.card }}>
                      <Text className="flex-1 text-base font-medium" style={{ color: selected ? colors.accent : colors.text }}>
                        {format(option)}
                      </Text>
                      {selected && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                    </Pressable>
                  )
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </>
  )
}
