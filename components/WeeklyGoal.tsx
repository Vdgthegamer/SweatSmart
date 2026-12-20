import { useNotifications } from '../lib/notifications'
import { useState } from 'react'
import { Text } from 'react-native'
import { useAuth } from '../lib/auth'
import { useTheme } from '../lib/theme'
import { Action } from './Action'
import { Choices } from './Choices'

type Props = { goal: number | null; disabled: boolean; onSelect: (value: number) => void }

export function WeeklyGoal({ goal, disabled, onSelect }: Props) {
  return (
    <Choices label="How many days a week will you train?" options={['1', '2', '3', '4', '5', '6', '7']}
      value={goal?.toString() ?? null} disabled={disabled} onSelect={value => onSelect(Number(value))} />
  )
}

export function GoalSetup({ onSaved }: { onSaved: () => void }) {
  const notifications = useNotifications()
  const { client, session } = useAuth()
  const { colors } = useTheme()
  const [goal, setGoal] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  async function save() {
    if (!goal || !session || saving) return
    setSaving(true)
    setFailed(false)
    try {
      const { error } = await client.from('profiles').update({ weekly_goal: goal })
        .eq('id', session.user.id).select('weekly_goal').single()
      if (error) throw error
      notifications.refresh()
      onSaved()
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  return (
    <>
      <WeeklyGoal goal={goal} disabled={saving} onSelect={setGoal} />
      <Text style={{ color: colors.muted }}>Sunday to Saturday · Change your goal in Settings anytime.</Text>
      {failed && <Text accessibilityRole="alert" style={{ color: colors.error }}>Could not save your goal. Try again.</Text>}
      <Action label={saving ? 'Saving…' : 'Save weekly goal'} disabled={!goal || saving} onPress={save} />
    </>
  )
}
