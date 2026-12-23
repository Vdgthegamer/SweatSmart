import AsyncStorage from '@react-native-async-storage/async-storage'
import { useRef, useState } from 'react'
import { Alert, Keyboard, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { completionKey, confirmation, deleteAccount, pendingKey } from '../lib/account'
import { outbox } from '../lib/localWorkouts'
import { cacheKey } from '../lib/outbox'
import { clearWorkout } from '../lib/activeWorkout'
import { useAuth } from '../lib/auth'
import { replaceAlerts } from '../lib/localAlerts'
import { useTheme } from '../lib/theme'
import { Action } from './Action'
import { FormInput } from './FormInput'

export function DeleteAccount({ disabled }: { disabled: boolean }) {
  const { client, session } = useAuth()
  const { colors } = useTheme()
  const [phase, setPhase] = useState<'closed' | 'warning' | 'confirm'>('closed')
  const [text, change] = useState('')
  const [error, fail] = useState('')
  const [busy, wait] = useState(false)
  const pending = useRef(false)

  function close() {
    if (pending.current) return
    setPhase('closed')
    change('')
    fail('')
  }

  async function submit() {
    if (!session || phase !== 'confirm' || text !== confirmation || pending.current) return
    const id = session.user.id
    Keyboard.dismiss()
    pending.current = true
    wait(true)
    fail('')
    let deleted = false
    try {
      await deleteAccount(text, {
        async remove(value) {
          const { error } = await client.rpc('delete_own_account', { confirmation:value })
          if (error) throw error
          deleted = true
        },
        async signOut() {
          const { error } = await client.auth.signOut({ scope:'local' })
          if (error && (await client.auth.getSession()).data.session) throw error
        },
        async clear() {
          await Promise.all([
            clearWorkout(id), outbox.clear(id), AsyncStorage.multiRemove([completionKey(id),pendingKey(id),cacheKey(id)]),
            replaceAlerts('all'),
          ])
        },
      })
    } catch {
      if (deleted) {
        setPhase('closed')
        Alert.alert('Account deleted', 'Device cleanup was incomplete. Sign out if still logged in and clear app storage on this phone.')
      } else {
        fail('Couldn’t confirm deletion. Check your connection and sign in again before retrying.')
      }
    } finally {
      pending.current = false
      wait(false)
    }
  }

  return (
    <>
      <Pressable accessibilityRole="button" className="min-h-14 justify-center p-4 disabled:opacity-50"
        disabled={disabled} onPress={() => setPhase('warning')}>
        <Text className="text-base font-semibold" style={{ color:colors.error }}>Delete account</Text>
      </Pressable>
      <Modal visible={phase !== 'closed'} animationType="slide" onRequestClose={close}>
        <SafeAreaView style={{ flex:1, backgroundColor:colors.background }}>
          <ScrollView contentContainerClassName="grow justify-center p-6" automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled">
            <View className="w-full max-w-xl self-center gap-5">
              <Text accessibilityRole="header" className="text-3xl font-bold" style={{ color:colors.text }}>
                {phase === 'warning' ? 'Delete your account?' : 'Confirm permanent deletion'}
              </Text>
              <Text className="text-base" style={{ color:colors.muted }}>{session?.user.email}</Text>
              <Text className="text-base leading-6" style={{ color:colors.text }}>
                This permanently deletes your account, all workouts and sets, saved routines, goals, achievements and bodyweight history. You cannot undo this.
              </Text>
              {phase === 'warning' ? <Action label="Continue" disabled={false} onPress={() => setPhase('confirm')} /> : <>
                <View><FormInput label="Type DELETE to confirm" value={text} onChangeText={change}
                  autoCapitalize="characters" autoCorrect={false} editable={!busy} /></View>
                {!!error && <Text accessibilityRole="alert" style={{ color:colors.error }}>{error}</Text>}
                <Action destructive label={busy ? 'Deleting…' : 'Permanently delete account'}
                  disabled={text !== confirmation || busy} onPress={submit} />
              </>}
              <Pressable disabled={busy} accessibilityRole="button" onPress={close} className="min-h-14 items-center justify-center">
                <Text className="text-base font-bold" style={{ color:colors.accent }}>Cancel</Text>
              </Pressable>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </>
  )
}
