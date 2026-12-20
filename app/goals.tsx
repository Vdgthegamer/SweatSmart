import { useState } from 'react'
import { Alert, Pressable, Text, View } from 'react-native'
import { Action } from '../components/Action'
import { Choices } from '../components/Choices'
import { DateField } from '../components/DateField'
import { DeleteButton } from '../components/DeleteButton'
import { DetailScreen } from '../components/DetailScreen'
import { ExercisePicker } from '../components/ExercisePicker'
import { FormInput } from '../components/FormInput'
import { GoalBar } from '../components/GoalSummary'
import { useAuth } from '../lib/auth'
import { dayKey } from '../lib/dates'
import { kinds, type Goal } from '../lib/goals'
import { useGoals } from '../lib/goalState'
import { useTheme } from '../lib/theme'
import { useWorkoutHome } from '../lib/useWorkoutHome'
import { displayWeight, parseKg, parseLoad } from '../lib/weight'

export default function Goals() {
  const { client, session } = useAuth()
  const { colors } = useTheme()
  const home = useWorkoutHome(session!.user.id)
  const { rows, failed, reload } = useGoals()
  const [editing, edit] = useState<Goal | null>()
  const [kind, choose] = useState<keyof typeof kinds>('exercise_weight')
  const [exercise, select] = useState<string | null>(null)
  const [picking, pick] = useState(false)
  const [text, change] = useState('')
  const [date, setDate] = useState<string | null>(null)
  const [busy, wait] = useState(false)
  const [error, fail] = useState('')
  const unit = home.data?.units ?? 'kg'
  const body = kind === 'bodyweight'
  function open(g: Goal | null) {
    edit(g)
    choose(g?.type ?? 'exercise_weight')
    select(g?.exercise_id ?? null)
    change(displayWeight(g?.target_kg ?? null,unit))
    setDate(g?.target_date ?? null)
    fail('')
  }
  async function save() {
    const target = editing && text === displayWeight(editing.target_kg,unit) ? editing.target_kg
      : (body ? parseKg : parseLoad)({ text, unit })
    if (!target || (!body && !exercise)) {
      fail(body ? 'Choose a bodyweight equivalent to 20–300 kg.' : 'Choose an exercise and a positive target.')
      return
    }
    wait(true)
    try {
      const values = { type:kind, exercise_id:body ? null : exercise, target_kg:target, target_date:date }
      const table = client.from('goals')
      const { error } = await (editing ? table.update(values).eq('id',editing.id) : table.insert(values)).select('id').single()
      if (error) throw error
      await reload()
      edit(undefined)
    } catch { fail('Could not save goal. Check your connection.' + (body ? ' Log your starting bodyweight first.' : '')) }
    finally { wait(false) }
  }
  return (
    <DetailScreen title="Goals" loading={!rows || !home.data} failed={failed || !!home.error}
      retry={() => { void reload(); home.reload() }}>
      {editing === undefined ? <>
        <Action label="+ New goal" disabled={busy} onPress={() => open(null)} />
        {!rows?.length && <Text style={{ color: colors.muted }}>No goals yet. Choose a lift or a bodyweight target.</Text>}
        {rows?.map(g => (
          <View key={g.id} className="gap-2 rounded-2xl p-4" style={{ backgroundColor: colors.card }}>
            <GoalBar goal={g} unit={unit} />
            <View className="flex-row items-center justify-between">
              <Pressable className="min-h-[44px] justify-center py-3" onPress={() => open(g)}><Text style={{ color: colors.accent }}>Edit goal</Text></Pressable>
              <DeleteButton label="Delete goal" description="This removes the goal and keeps your training history." disabled={busy}
                onConfirm={async () => {
                  const { error } = await client.from('goals').delete().eq('id',g.id)
                  if (error) Alert.alert('Could not delete goal')
                  await reload()
                }} />
            </View>
          </View>
        ))}
      </> : <>
        <Choices label="Goal type" value={kinds[kind]} options={Object.values(kinds)} disabled={busy}
          onSelect={v => choose((Object.keys(kinds) as (keyof typeof kinds)[]).find(k => kinds[k] === v)!)} />
        {!body && <Action label={home.data?.exercises.find(e => e.id === exercise)?.name ?? 'Choose exercise'}
          disabled={busy} onPress={() => pick(true)} />}
        {picking && <ExercisePicker exercises={home.data?.exercises ?? []} onClose={() => pick(false)}
          onPick={e => { select(e.id); pick(false) }} />}
        <FormInput label={'Target (' + unit + ')'} keyboardType="decimal-pad" value={text} onChangeText={change} />
        {date && <DateField allowFuture label="Target date" value={date} onChange={setDate} />}
        <Pressable className="min-h-[44px] justify-center py-2" onPress={() => setDate(date ? null : dayKey(new Date()))}>
          <Text style={{ color: colors.accent }}>{date ? 'Remove date' : '+ Optional target date'}</Text>
        </Pressable>
        {!!error && <Text style={{ color: colors.error }}>{error}</Text>}
        <Action label={busy ? 'Saving…' : 'Save goal'} disabled={busy} onPress={save} />
        <Pressable disabled={busy} className="min-h-[44px] justify-center py-3" onPress={() => edit(undefined)}><Text style={{ color: colors.muted }}>Cancel</Text></Pressable>
      </>}
    </DetailScreen>
  )
}
