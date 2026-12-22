import { useState } from 'react'
import { Modal, ScrollView, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useTheme } from '../lib/theme'
import { cardio, intensities, types, validActivity, type Activity } from '../lib/activities'
import { Choices } from './Choices'
import { FormInput } from './FormInput'
import { Action } from './Action'

function number(text: string) {
  return /^\d+([.,]\d+)?$/.test(text.trim()) ? Number(text.replace(',', '.')) : NaN
}

export function ActivityEditor({ initial, save, close }: {
  initial?: Activity
  save: (activity: Activity | null) => void
  close: () => void
}) {
  const { colors } = useTheme()
  const [name, select] = useState(initial?.name ?? 'Running')
  const [minutes, duration] = useState(String(initial?.minutes ?? ''))
  const [distance, setDistance] = useState(String(initial?.km ?? ''))
  const [energy, calories] = useState(String(initial?.kcal ?? ''))
  const [intensity, rate] = useState(initial?.intensity ?? 'Moderate')
  const [notes, write] = useState(initial?.notes ?? '')
  const [error, fail] = useState('')
  const isCardio = cardio.includes(name)

  function submit() {
    const activity = { name, minutes: number(minutes), intensity, notes: notes.trim(),
      km: isCardio && distance.trim() ? number(distance) : null, kcal: energy.trim() ? number(energy) : null }
    if (!validActivity(activity)) {
      fail('Use 1–1440 whole minutes. Optional values must be 0.001–2000 km and 0–50000 whole kcal.')
      return
    }
    save(activity)
  }

  return (
    <Modal animationType="slide" onRequestClose={close}>
      <SafeAreaView style={{ flex:1, backgroundColor:colors.background }}>
        <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerClassName="gap-4 p-5">
          <Text style={{ color:colors.text }} className="text-2xl font-bold">{initial ? 'Edit activity' : 'Add activity'}</Text>
          <Choices label="Cardio" options={cardio} value={name} onSelect={select} disabled={false} />
          <Choices label="Other activities" options={types.slice(cardio.length)} value={name} onSelect={select} disabled={false} />
          <FormInput label="Duration (minutes)" keyboardType="number-pad" value={minutes} onChangeText={duration} />
          {isCardio && <FormInput label="Distance (km, optional)" keyboardType="decimal-pad" value={distance} onChangeText={setDistance} />}
          <FormInput label="Calories (kcal, optional)" keyboardType="number-pad" value={energy} onChangeText={calories} />
          <Choices label="Intensity" options={intensities} value={intensity} onSelect={rate} disabled={false} />
          <FormInput label="Notes (optional)" multiline maxLength={500} value={notes} onChangeText={write} />
          {!!error && <Text accessibilityRole="alert" style={{ color:colors.error }}>{error}</Text>}
          <Action label={initial ? 'Save changes' : 'Add to workout'} disabled={false} onPress={submit} />
          {initial && <Action destructive label="Remove from workout" disabled={false} onPress={() => save(null)} />}
          <Action label="Cancel" disabled={false} onPress={close} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}
