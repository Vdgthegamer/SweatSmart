import Ionicons from '@expo/vector-icons/Ionicons'
import { useFocusEffect } from 'expo-router'
import { ExerciseSymbol } from '../../components/ExerciseSymbol'
import { PageTitle } from '../../components/Brand'
import { CustomExercise } from '../../components/CustomExercise'
import { useCallback, useState } from 'react'
import { ActivityIndicator, FlatList, Keyboard, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Action } from '../../components/Action'
import { LibraryFilters, useLibraryFilters } from '../../components/LibraryFilters'
import { ExerciseGuide } from '../../components/ExerciseGuide'
import { useAuth } from '../../lib/auth'
import type { LibraryExercise } from '../../lib/learn'
import { useTheme } from '../../lib/theme'

export default function Learn() {
  const { colors } = useTheme()
  const { client } = useAuth()
  const [rows, setRows] = useState<LibraryExercise[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const filters = useLibraryFilters(rows)
  const [selected, setSelected] = useState<LibraryExercise | null>(null)

  useFocusEffect(useCallback(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function load() {
      if (!attempt) setLoading(true)
      setFailed(false)
      try {
        const { data, error } = await client.from('exercises')
          .select('id,name,primary_muscle,secondary_muscles,equipment,movement_type,media_url,owner_id')
          .order('name').abortSignal(signal).returns<LibraryExercise[]>()
        if (error) throw error
        if (!signal.aborted) setRows(data)
      } catch {
        if (!signal.aborted) setFailed(true)
      } finally {
        if (!signal.aborted) setLoading(false)
      }
    }
    void load()
    return () => controller.abort()
  }, [client, attempt]))

  const { results } = filters
  const reload = () => { setLoading(true); setAttempt(n => n + 1) }
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList data={results} keyExtractor={item => item.id}
        onRefresh={reload} refreshing={loading && rows.length > 0}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerClassName="gap-3 px-5 py-6"
        ListHeaderComponent={(
          <View className="gap-4 pb-1">
            <PageTitle title="Learn">
              <CustomExercise compact library={rows} created={item=>{
                setRows(current=>[item,...current.filter(r=>r.id!==item.id)])
                filters.reset()
                filters.setSearch(item.name)
              }} />
            </PageTitle>
            <LibraryFilters filters={filters} showMovements />
            <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.muted }}>
              Exercise library · {results.length}
            </Text>
            {failed && (
              <>
                <Text accessibilityRole="alert" style={{ color: colors.error }}>Could not load the exercise library.</Text>
                <Action label="Retry" disabled={loading} onPress={reload} />
              </>
            )}
          </View>
        )}
        ListEmptyComponent={loading ? <ActivityIndicator accessibilityLabel="Loading exercises" color={colors.accent} /> : failed ? undefined : (
          <View className="gap-3 py-6">
            <Text style={{ color: colors.muted }}>{rows.length ? 'No matching exercises.' : 'The exercise library is empty.'}</Text>
            {rows.length > 0 && <Action label="Clear filters" disabled={false} onPress={filters.reset} />}
          </View>
        )}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" onPress={() => { Keyboard.dismiss(); setSelected(item) }}
            className="flex-row items-center gap-3 rounded-2xl border p-4 active:opacity-70"
            style={{ backgroundColor: colors.card, borderColor: colors.border }}>
            <ExerciseSymbol exercise={item} />
            <View className="flex-1 gap-1">
              <Text className="text-base font-semibold" style={{ color: colors.text }}>{item.name}</Text>
              <Text style={{ color: colors.muted }}>{[item.owner_id && 'Custom', item.primary_muscle, item.equipment].filter(Boolean).join(' · ')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.accent} />
          </Pressable>
        )} />
      {selected && <ExerciseGuide exercise={selected} onClose={() => setSelected(null)} />}
    </SafeAreaView>
  )
}
