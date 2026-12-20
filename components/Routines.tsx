import { RoutineRow } from './RoutineRow'
import { useState } from 'react'
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native'
import { useAuth } from '../lib/auth'
import type { Routine } from '../lib/routines'
import { useTheme } from '../lib/theme'
import type { Exercise } from '../lib/workout'
import type { Plan } from '../lib/schedule'
import { DeleteButton } from './DeleteButton'
import { RoutineEditor } from './RoutineEditor'
import { Section } from './Section'
import { SuggestedRoutines } from './SuggestedRoutines'

type SavedProps = { exercises: Exercise[]; rows: Routine[]; reload: () => void; onStart: (routine: Plan) => void }

type Props = Omit<SavedProps, 'rows'> & { rows?: Routine[]; failed: boolean; split_type: string | null }

export function Routines({ exercises, split_type, onStart, rows, reload, failed }: Props) {
  const { colors } = useTheme()
  const [tab, select] = useState('For you')

  return (
    <Section title="Routines">
      <View accessibilityRole="tablist" className="flex-row gap-1 rounded-xl p-1" style={{ backgroundColor: colors.background }}>
        {['For you', 'My routines'].map(label => (
          <Pressable key={label} accessibilityRole="tab" accessibilityState={{ selected: tab === label }}
            onPress={() => select(label)} className="min-h-[44px] flex-1 items-center justify-center rounded-lg px-2 py-2"
            style={{ backgroundColor: tab === label ? colors.card : colors.background }}>
            <Text className="text-center font-bold" style={{ color: tab === label ? colors.accent : colors.muted }}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {tab === 'For you'
        ? <SuggestedRoutines key={split_type} split={split_type} exercises={exercises} onStart={onStart}
            onSaved={() => { reload(); select('My routines') }} />
        : failed ? <Pressable className="min-h-[44px]" onPress={reload}><Text style={{ color: colors.error }}>Couldn’t load routines · Retry</Text></Pressable>
        : !rows ? <ActivityIndicator color={colors.accent} />
        : <SavedRoutines rows={rows} reload={reload} exercises={exercises} onStart={onStart} />}
    </Section>
  )
}

function SavedRoutines({ exercises, onStart, rows, reload }: SavedProps) {
  const { client } = useAuth()
  const { colors } = useTheme()
  const [editing, edit] = useState<Routine>()
  return (
    <>
      {!rows.length ? <Text style={{ color: colors.muted }}>Plan your first routine or save one after training.</Text>
        : rows.map(r => (
          <RoutineRow key={r.id} routine={r} exercises={exercises} onStart={() => onStart(r)}>
            <Pressable accessibilityRole="button" className="min-h-[44px] items-center justify-center" onPress={() => edit(r)}>
              <Text className="font-bold" style={{ color: colors.accent }}>Edit routine</Text>
            </Pressable>
            <DeleteButton label="Delete routine" description={r.name} disabled={false} onConfirm={async () => {
              const { error } = await client.from('routines').delete().eq('id',r.id)
              if (error) Alert.alert('Could not delete routine')
              reload()
            }} />
          </RoutineRow>
        ))}
      <Pressable className="min-h-[44px] justify-center py-2" onPress={() => edit({ name: '', items: [] })}>
        <Text className="font-semibold" style={{ color: colors.accent }}>+ Create routine</Text>
      </Pressable>
      {editing && <RoutineEditor initial={editing} exercises={exercises} close={saved => {
        edit(undefined)
        if (saved) reload()
      }} />}
    </>
  )
}
