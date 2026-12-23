import { useCompactLayout } from '../lib/useCompactLayout'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useMemo, useState } from 'react'
import { Keyboard, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { equipmentGroup, matchesSearch } from '../lib/learn'
import { muscleName } from '../lib/training'
import { useTheme } from '../lib/theme'
import type { Exercise } from '../lib/workout'
import { ExerciseFilters } from './ExerciseFilters'

function options(values: string[]) {
  return ['All', ...Array.from(new Set(values)).sort((a, b) => a.localeCompare(b))]
}

export function useLibraryFilters<T extends Exercise>(rows: T[]) {
  const [search, setSearch] = useState('')
  const [movement, setMovement] = useState('All')
  const [equipment, setEquipment] = useState('All')
  const [muscle, setMuscle] = useState('All')
  const equipmentOptions = useMemo(() => options(rows.map(e => equipmentGroup(e.equipment))), [rows])
  const muscleOptions = useMemo(() => options(rows.map(e => muscleName(e.primary_muscle))), [rows])
  const results = useMemo(() => rows.filter(e => matchesSearch(e, search, movement, equipment, muscle)),
    [rows,search,movement,equipment,muscle])
  function reset() {
    setSearch('')
    setMovement('All')
    setEquipment('All')
    setMuscle('All')
  }
  return { results, reset, search, setSearch, movement, setMovement, equipment, setEquipment,
    muscle, setMuscle, equipmentOptions, muscleOptions }
}

type Selector = 'Equipment' | 'Primary muscle'

export function LibraryFilters({ filters, showMovements = false }: {
  filters: ReturnType<typeof useLibraryFilters>
  showMovements?: boolean
}) {
  const compact = useCompactLayout()
  const { colors } = useTheme()
  const { bottom } = useSafeAreaInsets()
  const [open, setOpen] = useState<Selector | null>(null)
  const selectors = {
    Equipment: { options: filters.equipmentOptions, value: filters.equipment, select: filters.setEquipment },
    'Primary muscle': { options: filters.muscleOptions, value: filters.muscle, select: filters.setMuscle },
  }
  const active = open && selectors[open]
  return (
    <>
      <ExerciseFilters search={filters.search} setSearch={filters.setSearch} placeholder="Find an exercise"
        options={showMovements ? ['All', 'Push', 'Pull', 'Legs', 'Other'] : []}
        selected={filters.movement} onSelect={filters.setMovement} />
      <View className={compact ? "gap-2" : "flex-row gap-2"}>
        {(['Primary muscle', 'Equipment'] as const).map(label => {
          const { value } = selectors[label]
          const filtered = value !== 'All'
          return (
            <Pressable key={label} accessibilityRole="button" accessibilityLabel={label + ', ' + value}
              onPress={() => { Keyboard.dismiss(); setOpen(label) }}
              className="min-h-[44px] flex-row items-center gap-1 rounded-xl border px-3 py-2"
              style={{ flex:compact ? undefined : 1, backgroundColor: colors.card, borderColor: filtered ? colors.accent : colors.border }}>
              <Text className="flex-1 font-semibold" style={{ color: filtered ? colors.accent : colors.text }}>
                {filtered ? value : label}
              </Text>
              <Ionicons name="chevron-down" size={16} color={colors.accent} />
            </Pressable>
          )
        })}
      </View>
      {active && (
        <Modal transparent animationType="fade" onRequestClose={() => setOpen(null)}>
          <View className="flex-1 justify-end" style={{ backgroundColor: colors.scrim }}>
            <Pressable className="flex-1" accessibilityRole="button" accessibilityLabel="Dismiss" onPress={() => setOpen(null)} />
            <View className="rounded-t-3xl px-5 pt-2"
              style={{ maxHeight: '80%', backgroundColor: colors.card, paddingBottom: Math.max(bottom, 16) }}>
              <View className="flex-row items-center justify-between">
                <Text accessibilityRole="header" className="flex-1 text-xl font-bold" style={{ color: colors.text }}>{open}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Close" className="h-[44px] w-[44px] items-center justify-center" onPress={() => setOpen(null)}>
                  <Ionicons name="close" size={22} color={colors.text} />
                </Pressable>
              </View>
              <ScrollView style={{ flexShrink: 1 }}>
                {active.options.map(option => (
                  <Pressable key={option} accessibilityRole="radio" accessibilityState={{ checked: active.value === option }}
                    onPress={() => { active.select(option); setOpen(null) }}
                    className="min-h-[44px] flex-row items-center justify-between border-b" style={{ borderColor: colors.border }}>
                    <Text className="flex-1 text-base" style={{ color: colors.text }}>{option}</Text>
                    {active.value === option && <Ionicons name="checkmark-circle" size={21} color={colors.accent} />}
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </>
  )
}
