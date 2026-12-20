import { useState } from 'react'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../lib/auth'
import { useTheme } from '../lib/theme'
import type { Exercise } from '../lib/workout'
import { validTarget, type Routine } from '../lib/routines'
import { Action } from './Action'
import { ExercisePicker } from './ExercisePicker'
import { FormInput } from './FormInput'

export function RoutineEditor({ initial, exercises, copying = false, close }: {
  initial: Routine; copying?: boolean; exercises: Exercise[]; close: (saved: boolean) => void
}) {
  const { client } = useAuth()
  const { colors } = useTheme()
  const [name, rename] = useState(initial.name)
  const [items, set] = useState(initial.items)
  const [picking, pick] = useState(false)
  const [busy, wait] = useState(false)
  const [error, fail] = useState('')
  const available = exercises.filter(e => !items.some(t => t.exercise_id === e.id))
  async function save() {
    if (!name.trim() || !items.length || !items.every(validTarget)) {
      fail('Enter a name, add exercises and check the positive set counts and rep ranges.')
      return
    }
    wait(true)
    try {
      const { error } = await client.rpc('save_routine', { rid: copying ? null : initial.id ?? null, title: name.trim(), items })
      if (error) throw error
      close(true)
    } catch {
      fail('Could not save routine. Check your connection and try again.')
      wait(false)
    }
  }
  return (
    <Modal animationType="slide" onRequestClose={() => { if (!busy) close(false) }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerClassName="p-5 gap-4">
          <Text className="text-2xl font-bold" style={{ color: colors.text }}>{copying ? 'Customize a copy' : initial.id ? 'Edit routine' : 'New routine'}</Text>
          {copying && <Text style={{ color: colors.muted }}>Your changes will be saved in My routines. The original stays unchanged.</Text>}
          <FormInput label="Routine name" maxLength={80} value={name} onChangeText={rename} />
          {!items.length && <Text style={{ color: colors.muted }}>Add your first exercise to set targets.</Text>}
          {items.map((item,i) => (
            <View key={item.exercise_id} className="gap-2 rounded-2xl p-4" style={{ backgroundColor: colors.card }}>
              <Text className="font-bold" style={{ color: colors.text }}>
                {i+1}. {exercises.find(e => e.id === item.exercise_id)?.name ?? 'Unavailable'}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {(['target_sets','target_reps_min','target_reps_max'] as const).map((key,n) => (
                  <FormInput key={key} label={['Sets','Min reps','Max reps'][n]} keyboardType="number-pad"
                    maxLength={5} value={String(item[key] || '')}
                    onChangeText={v => set(items.map(t => t === item ? { ...t, [key]: Number(v) || 0 } : t))} />
                ))}
              </View>
              <View className="flex-row flex-wrap justify-between">
                {['↑ Up','↓ Down','Remove'].map((label,n) => {
                  const dest = i + (n ? 1 : -1)
                  return (
                    <Pressable key={label} disabled={n < 2 && !items[dest]} className="min-h-[44px] min-w-[44px] justify-center py-3 disabled:opacity-30"
                      onPress={() => {
                        const next = items.filter(t => t !== item)
                        if (n < 2) next.splice(dest,0,item)
                        set(next)
                      }}>
                      <Text style={{ color: n === 2 ? colors.error : colors.accent }}>{label}</Text>
                    </Pressable>
                  )
                })}
              </View>
            </View>
          ))}
          <Action label="+ Add exercise" disabled={busy || !available.length} onPress={() => pick(true)} />
          {picking && <ExercisePicker exercises={available} onClose={() => pick(false)} onPick={exercise => {
            set([...items, { exercise_id: exercise.id, target_sets: 3, target_reps_min: 8, target_reps_max: 12 }])
            pick(false)
          }} />}
          {!!error && <Text accessibilityRole="alert" style={{ color: colors.error }}>{error}</Text>}
          <Action label={busy ? 'Saving…' : copying ? 'Save to My routines' : 'Save routine'} disabled={busy} onPress={save} />
          <Pressable className="min-h-[44px] items-center justify-center py-3" disabled={busy} onPress={() => close(false)}>
            <Text style={{ color: colors.muted }}>Cancel</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}
