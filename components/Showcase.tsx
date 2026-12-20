import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { badgeKey, type Badge } from '../lib/achievements'
import { useAuth } from '../lib/auth'
import { useTheme } from '../lib/theme'
import { Action } from './Action'
import { BadgeArt } from './BadgeArt'

export function Showcase({ earned, initial }: { earned: Badge[]; initial: string[] }) {
  const { colors } = useTheme()
  const { client, session } = useAuth()
  const [saved, setSaved] = useState(initial)
  const [draft, edit] = useState<string[] | null>(null)
  const [busy, wait] = useState(false)
  const pinned = saved.flatMap(id => earned.filter(b => badgeKey(b) === id))
  async function save() {
    if (!draft || !session || busy) return
    wait(true)
    try {
      const { error } = await client.from('profiles').update({ featured_badges: draft })
        .eq('id', session.user.id).select('id').single()
      if (error) throw error
      setSaved(draft)
      edit(null)
    } catch { Alert.alert('Couldn’t save showcase', 'Check your connection and retry.') }
    finally { wait(false) }
  }
  return (
    <View className="gap-2 rounded-2xl border p-4" style={{ backgroundColor:colors.card, borderColor:colors.border }}>
      <Pressable accessibilityRole="button" disabled={!earned.length} onPress={() => edit(pinned.map(badgeKey))}
        className="min-h-[44px] flex-row flex-wrap items-center justify-between gap-2">
        <Text className="text-lg font-bold" style={{ color:colors.text }}>Badge showcase</Text>
        {!!earned.length && <Text className="font-semibold" style={{ color:colors.accent }}>Edit · {pinned.length}/3</Text>}
      </Pressable>
      {pinned.length ? <View className="flex-row gap-1">
        {pinned.map(b => <View key={badgeKey(b)} className="flex-1 items-center">
          <BadgeArt badge={b} size={66} />
          <Text className="text-center text-xs font-semibold" style={{ color:colors.text }}>{b.title}</Text>
        </View>)}
      </View> : <Text style={{ color:colors.muted }}>Pin up to three earned badges here.</Text>}
      {draft && <Modal animationType="slide" onRequestClose={() => { if (!busy) edit(null) }}>
        <SafeAreaView style={{flex:1, backgroundColor:colors.background}}>
          <View className="flex-1 gap-3 px-5 py-3">
            <Text className="text-2xl font-bold" style={{color:colors.text}}>Featured badges · {draft.length}/3</Text>
            <ScrollView>
              {earned.map(b => {
                const id = badgeKey(b)
                const checked = draft.includes(id)
                return <Pressable key={id} accessibilityRole="checkbox" accessibilityState={{checked}}
                  disabled={busy || (!checked && draft.length >= 3)} className="flex-row items-center gap-2 py-2 disabled:opacity-50"
                  onPress={() => edit(checked ? draft.filter(v => v !== id) : [...draft,id])}>
                  <BadgeArt badge={b} size={54} />
                  <Text className="flex-1 font-bold" style={{color:colors.text}}>{b.title}</Text>
                  <Ionicons name={checked ? 'checkbox' : 'square-outline'} color={colors.accent} size={24} />
                </Pressable>
              })}
            </ScrollView>
            <Action label={busy ? 'Saving…' : 'Save showcase'} disabled={busy} onPress={save} />
            <Pressable accessibilityRole="button" disabled={busy} className="min-h-[44px] items-center justify-center" onPress={() => edit(null)}>
              <Text style={{color:colors.text}}>Cancel</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>}
    </View>
  )
}
