import { CustomExercise } from './CustomExercise'
import Ionicons from '@expo/vector-icons/Ionicons'
import { LibraryFilters, useLibraryFilters } from './LibraryFilters'
import { Action } from './Action'
import { FlatList, Modal, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useTheme } from '../lib/theme'
import type { Exercise } from '../lib/workout'

type Props = {
  onCreate?: (exercise:Exercise)=>void
  onActivity?: () => void
  extended?: boolean
  exercises: Exercise[]
  onPick: (exercise: Exercise) => void
  onClose: () => void
}

export function ExercisePicker({ exercises, onCreate, extended, onActivity, onPick, onClose }: Props) {
  const { colors } = useTheme()
  const filters = useLibraryFilters(exercises)
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <View className="flex-1 gap-4 px-5 pt-4">
          <View className="flex-row items-center justify-between">
            <Text className="flex-1 text-2xl font-bold" style={{ color: colors.text }}>{extended ? 'Extend workout' : 'Add exercise'}</Text>
            <Pressable accessibilityRole="button" onPress={onClose} className="min-h-[44px] justify-center py-3">
              <Text style={{ color: colors.accent }}>Cancel</Text>
            </Pressable>
          </View>
          {extended && onActivity && <Action label="Cardio or other activity" disabled={false} onPress={onActivity} />}
          {extended && <Text style={{ color: colors.muted }}>Pick a primary muscle or search the full library. Everything counts toward this workout.</Text>}
          <FlatList data={filters.results} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
            keyExtractor={item => item.id}
            ListHeaderComponent={<View className="gap-3 pb-3">{onCreate && <CustomExercise library={exercises} created={onCreate} />}<LibraryFilters filters={filters} /></View>}
            ListEmptyComponent={(
              <View className="gap-3">
                <Text style={{ color: colors.muted }}>No matching exercises.</Text>
                <Action label="Clear filters" disabled={false} onPress={filters.reset} />
              </View>
            )}
            renderItem={({ item }) => (
              <Pressable accessibilityRole="button" onPress={() => onPick(item)}
                className="flex-row items-center gap-3 border-b py-4" style={{ borderColor: colors.border }}>
                <View className="flex-1 gap-1">
                  <Text className="text-base font-semibold" style={{ color: colors.text }}>{item.name}</Text>
                  <Text style={{ color: colors.muted }}>{[item.primary_muscle, item.equipment].filter(Boolean).join(' · ')}</Text>
                </View>
                <Ionicons name="add-circle-outline" size={25}
                  color={colors.accent} />
              </Pressable>
            )} />
        </View>
      </SafeAreaView>
    </Modal>
  )
}
