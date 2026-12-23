import { useState } from 'react'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../lib/auth'
import { customName, type LibraryExercise } from '../lib/learn'
import { useTheme } from '../lib/theme'
import { muscles, type Muscle } from '../lib/training'
import type { Exercise } from '../lib/workout'
import { Action } from './Action'
import { Choices } from './Choices'
import { FormInput } from './FormInput'

type Props = { library:Exercise[]; created:(item:LibraryExercise)=>void }

export function CustomExercise({library,created,compact}:Props & { compact?: boolean }) {
  const [open, show] = useState(false)
  const {colors} = useTheme()
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel="Create custom exercise" onPress={()=>show(true)}
      className={compact ? 'min-h-[44px] max-w-full justify-center rounded-full px-4' : 'min-h-12 justify-center'}
      style={compact && { backgroundColor: colors.accent }}>
      <Text className="font-bold" style={{color: compact ? colors.onAccent : colors.accent}}>
        {compact ? '+ New exercise' : '＋ Create custom exercise'}
      </Text>
    </Pressable>
    {open && <Editor library={library} created={item=>{show(false);created(item)}} close={()=>show(false)} />}
  </>
}

function Editor({library,created,close}:Props & {close:()=>void}) {
  const {client,session} = useAuth()
  const {colors} = useTheme()
  const [input, name] = useState('')
  const [equipment, equip] = useState('')
  const [primary, select] = useState<Muscle | null>(null)
  const [secondary, support] = useState<Muscle[]>([])
  const [movement, move] = useState('Other')
  const [busy, wait] = useState(false)
  const [error, fail] = useState('')
  async function save() {
    if (busy || !primary || !session) return
    const result = customName(input,library)
    if (!result.name) return fail(result.error!)
    wait(true)
    fail('')
    try {
      const {data,error} = await client.from('exercises').insert({
        owner_id:session.user.id,name:result.name,primary_muscle:primary,secondary_muscles:secondary,
        equipment:equipment.trim() || 'Other',movement_type:movement.toLowerCase(),
      }).select('id,name,primary_muscle,secondary_muscles,equipment,movement_type,media_url,owner_id').single<LibraryExercise>()
      if (error) {
        fail(['23505','42501'].includes(error.code) ? 'Check for an existing exercise with that name.' : 'Could not save. Check your connection and database setup.')
        return
      }
      created(data)
    } catch { fail('Could not save. Check your connection and retry.') }
    finally { wait(false) }
  }
  return <Modal animationType="slide" onRequestClose={()=>{if(!busy) close()}}>
    <SafeAreaView style={{backgroundColor:colors.background,flex:1}}>
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerClassName="gap-5 p-5">
        <Pressable accessibilityRole="button" disabled={busy} onPress={close} className="min-h-12 justify-center">
          <Text style={{color:colors.accent}}>Cancel</Text>
        </Pressable>
        <Text className="text-2xl font-bold" style={{color:colors.text}}>New exercise</Text>
        <Text style={{color:colors.muted}}>Only you can see this exercise. Its movement and muscles determine which workouts include it.</Text>
        <FormInput label="Name" maxLength={80} value={input} onChangeText={name} />
        <FormInput label="Equipment" maxLength={60} placeholder="e.g. Barbell" placeholderTextColor={colors.muted} value={equipment} onChangeText={equip} />
        <Choices label="Movement" options={['Push','Pull','Legs','Other']} value={movement} onSelect={move} disabled={busy} />
        <Choices label="Primary muscle" options={muscles} value={primary} disabled={busy}
          onSelect={m=>{select(m);support(secondary.filter(s=>s!==m))}} />
        {primary && <>
          <Text className="font-semibold" style={{color:colors.text}}>Supporting muscles · optional</Text>
          <View className="flex-row flex-wrap gap-2">
            {muscles.filter(m=>m!==primary).map(m=>{
              const checked = secondary.includes(m)
              return <Pressable key={m} accessibilityRole="checkbox" accessibilityState={{checked}} disabled={busy}
                className="min-h-12 justify-center rounded-xl px-3" style={{backgroundColor:checked ? colors.accent : colors.card}}
                onPress={()=>support(checked ? secondary.filter(s=>s!==m) : [...secondary,m])}>
                <Text style={{color:checked ? colors.onAccent : colors.text}}>{m}</Text>
              </Pressable>
            })}
          </View>
        </>}
        {!!error && <Text accessibilityRole="alert" style={{color:colors.error}}>{error}</Text>}
        <Action label={busy?'Saving…':'Save exercise'} disabled={busy || !primary || !input.trim()} onPress={save} />
      </ScrollView>
    </SafeAreaView>
  </Modal>
}
