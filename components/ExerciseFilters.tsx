import { MotionButton } from './Motion'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from 'react-native'
import { useTheme } from '../lib/theme'

type Props = {
  search: string
  setSearch: (text: string) => void
  placeholder: string
  options: string[]
  selected: string
  onSelect: (option: string) => void
}

export function ExerciseFilters({ search, setSearch, placeholder, options, selected, onSelect }: Props) {
  const { width, fontScale } = useWindowDimensions()
  const compact = width / fontScale < 400
  const { colors, dark } = useTheme()
  return (
    <>
      <View className="flex-row items-center gap-2 rounded-xl border px-3"
        style={{ backgroundColor: colors.card, borderColor: colors.border }}>
        <Ionicons name="search" size={20} color={colors.muted} />
        <TextInput className="min-h-[44px] min-w-0 flex-1 py-3 text-base" style={{ color: colors.text }} value={search}
          onChangeText={setSearch} accessibilityLabel={placeholder} autoCorrect={false}
          keyboardAppearance={dark ? 'dark' : 'light'} returnKeyType="search"
          placeholder={placeholder} placeholderTextColor={colors.muted} />
        {!!search && (
          <Pressable accessibilityLabel="Clear search" accessibilityRole="button" className="h-[44px] w-[44px] items-center justify-center" onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={20} color={colors.muted} />
          </Pressable>
        )}
      </View>
      {options.length > 0 && <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        contentContainerClassName={compact ? "gap-1" : "gap-2"}>
        {options.map(option => (
          <MotionButton compact key={option} accessibilityRole="button" accessibilityState={{ selected: selected === option }}
            onPress={() => onSelect(option)} className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full border"
            style={{ paddingHorizontal: compact ? 8 : 16, backgroundColor: selected === option ? colors.accent : colors.card,
              borderColor: selected === option ? colors.accent : colors.border }}>
            <Text className="font-semibold" style={{ color: selected === option ? colors.onAccent : colors.text }}>{option}</Text>
          </MotionButton>
        ))}
      </ScrollView>}
    </>
  )
}
