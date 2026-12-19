import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { FlatList, Modal, Pressable, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useTheme } from '../lib/theme'
import type { Exercise } from '../lib/workout'

type Props = {
  exercises: Exercise[]
  selected: string[]
  onPick: (exercise: Exercise) => void
  onClose: () => void
}

export function ExercisePicker({ exercises, selected, onPick, onClose }: Props) {
  const { colors, dark } = useTheme()
  const [search, setSearch] = useState('')
  const filtered = exercises.filter(e =>
    [e.name, e.primary_muscle, e.equipment, e.movement_type].join(' ')
      .toLowerCase().includes(search.trim().toLowerCase()))
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <View className="flex-1 gap-4 px-5 pt-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-2xl font-bold" style={{ color: colors.text }}>Add exercise</Text>
            <Pressable accessibilityRole="button" onPress={onClose} className="py-3">
              <Text style={{ color: colors.accent }}>Cancel</Text>
            </Pressable>
          </View>
          <TextInput value={search} onChangeText={setSearch} autoCorrect={false}
            accessibilityLabel="Search exercises" placeholder="Exercise, muscle or equipment"
            placeholderTextColor={colors.muted} keyboardAppearance={dark ? 'dark' : 'light'}
            className="rounded-xl border px-4 py-3 text-base"
            style={{ backgroundColor: colors.card, borderColor: colors.border, color: colors.text }} />
          <FlatList data={filtered} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
            keyExtractor={item => item.id}
            ListEmptyComponent={<Text style={{ color: colors.muted }}>No matching exercises.</Text>}
            renderItem={({ item }) => {
              const added = selected.includes(item.id)
              return (
                <Pressable accessibilityRole="button" disabled={added} onPress={() => onPick(item)}
                  className="flex-row items-center gap-3 border-b py-4" style={{ borderColor: colors.border }}>
                  <View className="flex-1 gap-1">
                    <Text className="text-base font-semibold" style={{ color: colors.text }}>{item.name}</Text>
                    <Text style={{ color: colors.muted }}>{[item.primary_muscle, item.equipment].filter(Boolean).join(' · ')}</Text>
                  </View>
                  <Ionicons name={added ? 'checkmark-circle' : 'add-circle-outline'} size={25}
                    color={added ? colors.muted : colors.accent} />
                </Pressable>
              )
            }} />
        </View>
      </SafeAreaView>
    </Modal>
  )
}
