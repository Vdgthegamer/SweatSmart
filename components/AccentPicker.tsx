import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { accentColor, accentNames, type Accent } from '../lib/accents'
import { useTheme } from '../lib/theme'

type Props = { value: Accent; disabled: boolean; choose: (name: Accent) => void }

export function Swatches({ value, disabled, choose }: Props) {
  const { colors, dark } = useTheme()
  return (
    <View className="flex-row flex-wrap gap-2">
      {accentNames.map(name => (
        <Pressable key={name} accessibilityRole="radio" accessibilityState={{ checked:value === name }}
          disabled={disabled} onPress={() => choose(name)} className="min-h-[46px] max-w-full grow flex-row items-center gap-2 rounded-xl border px-3"
          style={{ borderColor:value === name ? accentColor(name,dark) : colors.border }}>
          <View className="h-5 w-5 items-center justify-center rounded-full" style={{ backgroundColor:accentColor(name,dark) }}>
            {value === name && <Ionicons name="checkmark" color={colors.onAccent} size={16} />}
          </View>
          <Text className="shrink font-medium" style={{ color:colors.text }}>{name}</Text>
        </Pressable>
      ))}
    </View>
  )
}

export function AccentPicker({ disabled }: { disabled: boolean }) {
  const { accent, applyAccent, colors, dark } = useTheme()
  const [preview, select] = useState(accent)
  const color = accentColor(preview,dark)
  return (
    <View className="gap-3 border-t p-4" style={{ borderColor:colors.border }}>
      <Text className="text-base font-semibold" style={{ color:colors.text }}>Accent · {accent}</Text>
      <Swatches value={preview} disabled={disabled} choose={select} />
      {preview !== accent && (
        <>
          <Text style={{ color }} className="font-semibold">Preview · {preview}</Text>
          <Pressable accessibilityRole="button" disabled={disabled} onPress={() => applyAccent(preview)}
            className="min-h-[48px] items-center justify-center rounded-xl px-3" style={{ backgroundColor:color }}>
            <Text style={{ color:colors.onAccent }} className="font-bold">Apply {preview}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" disabled={disabled} onPress={() => select(accent)}
            className="min-h-[44px] items-center justify-center">
            <Text style={{ color:colors.text }}>Cancel preview</Text>
          </Pressable>
        </>
      )}
    </View>
  )
}
