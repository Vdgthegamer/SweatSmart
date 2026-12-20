import { ProgressLink } from './ProgressLink'
import { useMemo, useState } from 'react'
import { SectionList, Text, View } from 'react-native'
import { recordGroups, records, type ExerciseRecord, type Lift } from '../lib/training'
import { displayWeight, type Unit } from '../lib/weight'
import { useTheme } from '../lib/theme'
import { Action } from './Action'
import { ExerciseFilters } from './ExerciseFilters'

function RecordRow({ record, unit }: { record: ExerciseRecord; unit: Unit }) {
  const { colors } = useTheme()
  const values = [
    ['Heaviest', displayWeight(record.weight, unit) + ' ' + unit],
    ['Most reps', String(record.reps)],
    ['Est. 1RM', displayWeight(record.max, unit) + ' ' + unit],
  ]
  return (
    <View className="mb-3 gap-3 rounded-2xl border p-4" style={{ backgroundColor: colors.card, borderColor: colors.border }}>
      <Text className="text-lg font-semibold" style={{ color: colors.text }}>{record.name}</Text>
      <View className="flex-row flex-wrap gap-2">
        {values.map(([label, value]) => (
          <View key={label} className="min-w-[88px] flex-1 gap-1">
            <Text className="text-sm" style={{ color: colors.muted }}>{label}</Text>
            <Text className="text-base font-bold" style={{ color: colors.accent }}>{value}</Text>
          </View>
        ))}
      </View>
      <ProgressLink id={record.id} name={record.name} />
    </View>
  )
}

export function PersonalRecords({ lifts, unit }: { lifts: Lift[]; unit: Unit }) {
  const { colors } = useTheme()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState('All')
  const rows = useMemo(() => records(lifts), [lifts])
  const options = useMemo(() => ['All', ...Array.from(new Set(rows.map(r => r.muscle))).sort((a, b) => a.localeCompare(b))], [rows])
  const sections = recordGroups(rows, selected, search)

  if (!rows.length) return (
    <Text className="px-5" style={{ color: colors.muted }}>Save a workout to see your personal records here.</Text>
  )
  return (
    <>
      <View className="gap-4 px-5 pb-2">
        <ExerciseFilters search={search} setSearch={setSearch} placeholder="Search exercise or muscle"
          options={options} selected={selected} onSelect={setSelected} />
      </View>
      <SectionList sections={sections} keyExtractor={item => item.id}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerClassName="px-5 pb-6" stickySectionHeadersEnabled
        renderSectionHeader={({ section }) => (
          <Text accessibilityRole="header" className="py-3 text-xs font-bold uppercase tracking-widest"
            style={{ color: colors.muted, backgroundColor: colors.background }}>
            {section.title} · {section.data.length}
          </Text>
        )}
        renderItem={({ item }) => <RecordRow record={item} unit={unit} />}
        ListEmptyComponent={(
          <View className="gap-4 py-6">
            <Text style={{ color: colors.muted }}>No matching records.</Text>
            <Action label="Clear filters" disabled={false} onPress={() => {
              setSearch('')
              setSelected('All')
            }} />
          </View>
        )}
        ListFooterComponent={sections.length ? (
          <Text className="py-2" style={{ color: colors.muted }}>
            All-time bests grouped by primary muscle. Estimated one-rep max uses the Epley formula.
          </Text>
        ) : undefined} />
    </>
  )
}
