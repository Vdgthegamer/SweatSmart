import Ionicons from '@expo/vector-icons/Ionicons'
import { useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, Keyboard, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Action } from '../../components/Action'
import { ExerciseGuide } from '../../components/ExerciseGuide'
import { useAuth } from '../../lib/auth'
import { matchesSearch, type LibraryExercise } from '../../lib/learn'
import { useTheme } from '../../lib/theme'

const movements = ['All', 'Push', 'Pull', 'Legs', 'Other']

export default function Learn() {
  const { colors, dark } = useTheme()
  const { client } = useAuth()
  const [rows, setRows] = useState<LibraryExercise[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [search, setSearch] = useState('')
  const [movement, setMovement] = useState('All')
  const [selected, setSelected] = useState<LibraryExercise | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function load() {
      setLoading(true)
      setFailed(false)
      try {
        const { data, error } = await client.from('exercises')
          .select('id,name,primary_muscle,secondary_muscles,equipment,movement_type,media_url')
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
  }, [client, attempt])

  const results = rows.filter(item => matchesSearch(item, search, movement))
  const reload = () => setAttempt(n => n + 1)
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.background }}>
      <View className="gap-4 px-5 pt-6">
        <Text accessibilityRole="header" className="text-3xl font-bold" style={{ color: colors.text }}>Learn</Text>
        <View className="flex-row items-center gap-2 rounded-xl border px-3"
          style={{ backgroundColor: colors.card, borderColor: colors.border }}>
          <Ionicons name="search" size={20} color={colors.muted} />
          <TextInput className="flex-1 py-3 text-base" style={{ color: colors.text }} value={search}
            onChangeText={setSearch} accessibilityLabel="Search exercises" autoCorrect={false}
            keyboardAppearance={dark ? 'dark' : 'light'} returnKeyType="search"
            placeholder="Exercise, muscle or equipment" placeholderTextColor={colors.muted} />
          {!!search && (
            <Pressable accessibilityLabel="Clear search" accessibilityRole="button" hitSlop={10} onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={20} color={colors.muted} />
            </Pressable>
          )}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
          contentContainerClassName="gap-2">
          {movements.map(option => (
            <Pressable key={option} accessibilityRole="button" accessibilityState={{ selected: movement === option }}
              onPress={() => setMovement(option)} className="min-h-11 justify-center rounded-full border px-4"
              style={{ backgroundColor: movement === option ? colors.accent : colors.card,
                borderColor: movement === option ? colors.accent : colors.border }}>
              <Text className="font-semibold" style={{ color: movement === option ? colors.onAccent : colors.text }}>{option}</Text>
            </Pressable>
          ))}
        </ScrollView>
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
      <FlatList data={results} keyExtractor={item => item.id}
        onRefresh={reload} refreshing={loading && rows.length > 0}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerClassName="gap-3 px-5 pb-6 pt-3"
        ListEmptyComponent={loading ? <ActivityIndicator color={colors.accent} /> : failed ? undefined : (
          <View className="gap-3 py-6">
            <Text style={{ color: colors.muted }}>{rows.length ? 'No matching exercises.' : 'The exercise library is empty.'}</Text>
            {rows.length > 0 && <Action label="Clear filters" disabled={false} onPress={() => {
              setSearch('')
              setMovement('All')
            }} />}
          </View>
        )}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" onPress={() => { Keyboard.dismiss(); setSelected(item) }}
            className="flex-row items-center gap-3 rounded-2xl border p-4 active:opacity-70"
            style={{ backgroundColor: colors.card, borderColor: colors.border }}>
            <View className="flex-1 gap-1">
              <Text className="text-base font-semibold" style={{ color: colors.text }}>{item.name}</Text>
              <Text style={{ color: colors.muted }}>{[item.primary_muscle, item.equipment].filter(Boolean).join(' · ')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.accent} />
          </Pressable>
        )} />
      {selected && <ExerciseGuide exercise={selected} onClose={() => setSelected(null)} />}
    </SafeAreaView>
  )
}
