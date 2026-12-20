import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { FlatList, Keyboard, Modal, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { Measurement } from '../lib/dates'
import { useTheme } from '../lib/theme'
import { displayWeight, type Unit } from '../lib/weight'
import { DeleteButton } from './DeleteButton'

export function WeightHistory({ rows, unit, busy, remove }: {
  rows: Measurement[]; unit: Unit; busy: boolean; remove: (selected: Measurement[]) => Promise<void>
}) {
  const { colors } = useTheme()
  const [open, show] = useState(false)
  const [dates, select] = useState(new Set<string>())
  function close() {
    show(false)
    select(new Set())
  }
  const count = dates.size
  return (
    <>
      <Pressable accessibilityRole="button" disabled={busy} onPress={() => { Keyboard.dismiss(); show(true) }}
        className="min-h-[44px] flex-row items-center justify-center gap-2">
        <Ionicons name="trash-outline" size={19} color={colors.error} />
        <Text className="shrink font-semibold" style={{ color: colors.error }}>Delete past entries</Text>
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={() => { if (!busy) close() }}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
          <View className="flex-1 gap-3 px-5 py-3">
            <Text accessibilityRole="header" className="text-2xl font-bold" style={{ color: colors.text }}>Bodyweight history</Text>
            <Text style={{ color: colors.muted }}>Select measurements to delete.</Text>
            <FlatList data={open ? [...rows].reverse() : []} keyExtractor={row => row.measured_on}
              renderItem={({ item }) => {
                const date = item.measured_on
                const checked = dates.has(date)
                return (
                  <Pressable disabled={busy} accessibilityRole="checkbox" accessibilityState={{ checked }}
                    className="mb-2 min-h-[52px] flex-row items-center gap-3 rounded-xl p-3"
                    style={{ backgroundColor: checked ? colors.error + '15' : colors.card }}
                    onPress={() => select(current => {
                      const next = new Set(current)
                      if (next.has(date)) next.delete(date)
                      else next.add(date)
                      return next
                    })}>
                    <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={24} color={checked ? colors.error : colors.muted} />
                    <View className="flex-1 flex-row flex-wrap justify-between gap-2">
                      <Text style={{ color: colors.text }}>{date}</Text>
                      <Text className="font-bold" style={{ color: colors.text }}>{displayWeight(item.weight_kg, unit)} {unit}</Text>
                    </View>
                  </Pressable>
                )
              }} />
            <DeleteButton disabled={!count || busy} label={busy ? 'Deleting…' : 'Delete selected (' + count + ')'}
              description={'This will remove ' + count + (count === 1 ? ' measurement.' : ' measurements.')}
              onConfirm={async () => {
                await remove(rows.filter(row => dates.has(row.measured_on)))
                close()
              }} />
            <Pressable disabled={busy} accessibilityRole="button" className="min-h-[44px] items-center justify-center" onPress={close}>
              <Text className="font-bold" style={{ color: colors.text }}>Cancel</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  )
}
