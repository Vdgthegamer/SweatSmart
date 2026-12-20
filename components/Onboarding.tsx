import { Birthday } from './Birthday'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { Keyboard, Pressable, ScrollView, Text, View } from 'react-native'
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../lib/auth'
import { dayKey } from '../lib/dates'
import { finish, setupChange, type SetupProfile } from '../lib/onboarding'
import { useTheme } from '../lib/theme'
import { displayWeight } from '../lib/weight'
import { Action } from './Action'
import { Choices } from './Choices'
import { FormInput } from './FormInput'
import { NameInput } from './NameInput'
import { WeeklyGoal } from './WeeklyGoal'

const pages = [
  ['barbell-outline', 'Welcome to SweatSmart', 'Log your lifts, track your progress and train toward your goals.'],
  ['scale-outline', 'How do you measure?', 'Choose the unit you use in the gym. You can change it later.'],
  ['person-outline', 'Your starting point', 'We’ll save this as your first bodyweight entry in Stats.'],
  ['layers-outline', 'How do you train?', 'Your split controls the workout choices on Home.'],
  ['calendar-outline', 'Plan your week', 'Choose a realistic target for Sunday through Saturday.'],
  ['notifications-outline', 'Reminders are optional', 'Want a rest timer alert or a weekly summary? Turn them on later in Settings → Notifications. We’ll ask for permission then.'],
  ['checkmark-circle-outline', 'You’re all set', 'Start a workout on Home or explore the exercise library in Learn.'],
] as const

export function Onboarding({ initial, done }: { initial: SetupProfile; done: () => void }) {
  const { client } = useAuth()
  const { colors } = useTheme()
  const [profile, set] = useState(initial)
  const [text, change] = useState<string | null>(null)
  const [back, reverse] = useState(false)
  const [busy, wait] = useState(false)
  const [error, fail] = useState('')
  const step = profile.onboarding_step
  const [icon, title, intro] = pages[step]

  async function move(direction: 'next' | 'back' | 'skip') {
    if (busy) return
    Keyboard.dismiss()
    const result = setupChange(profile, text, direction)
    if (!result.profile) return fail(result.error)
    wait(true)
    fail('')
    try {
      const { error } = await client.rpc('save_onboarding', {
        p_step:step, p_next:result.next, p_day:dayKey(new Date()),
        p_value:{ birthday:profile.birthday, display_name:result.profile.display_name, units:profile.units, sex:profile.sex, kg:result.profile.bodyweight_kg,
          split:profile.split_type, goal:profile.weekly_goal },
      })
      if (error) throw error
      if (result.next === finish) return done()
      reverse(direction === 'back')
      change(null)
      set(result.profile)
    } catch {
      fail('Couldn’t save this step. Check your connection and try again.')
    } finally { wait(false) }
  }

  return (
    <SafeAreaView style={{ flex:1, backgroundColor:colors.background }}>
      <ScrollView key={step} automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
        contentContainerClassName="grow px-6 py-5">
        <View className="w-full max-w-xl grow self-center gap-6">
          <View className="flex-row flex-wrap items-center justify-between gap-3">
            <View accessible accessibilityLabel={step < 6 ? 'Step ' + (step+1) + ' of 6' : 'Setup complete'} className="flex-row gap-2">
              {pages.slice(0,6).map((page,i) => (
                <View key={page[0]} className="h-2 rounded-full"
                  style={{ width:step === i ? 24 : 8, backgroundColor:i <= step ? colors.accent : colors.border }} />
              ))}
            </View>
            {step < 6 && <Pressable accessibilityRole="button" className="min-h-14 justify-center" disabled={busy} onPress={() => move('skip')}>
              <Text className="font-semibold" style={{ color:colors.muted }}>Skip setup</Text>
            </Pressable>}
          </View>
          <Animated.View entering={(back ? FadeInLeft : FadeInRight).duration(240)} style={{ flexGrow:1, justifyContent:'center', gap:20 }}>
            <View className="h-20 w-20 items-center justify-center rounded-3xl" style={{ backgroundColor:colors.accent+'18' }}>
              <Ionicons name={icon} size={40} color={colors.accent} />
            </View>
            <Text accessibilityRole="header" className="text-3xl font-bold" style={{ color:colors.text }}>{title}</Text>
            <Text className="text-base leading-6" style={{ color:colors.muted }}>{intro}</Text>
            {step === 0 && <NameInput label="What should we call you?" disabled={busy}
              value={text ?? profile.display_name} onChange={change} />}
            {step === 0 && <Birthday value={profile.birthday} disabled={busy} onChange={birthday => set({ ...profile, birthday })} />}
            {step === 1 && <Choices label="Weight unit" options={['kg','lb'] as const} value={profile.units}
              disabled={busy} onSelect={units => set({ ...profile, units })} />}
            {step === 2 && <>
              <Choices label="Sex" options={['Female','Male','Other','Prefer not to say']} value={profile.sex}
                disabled={busy} onSelect={sex => set({ ...profile, sex })} />
              <View><FormInput label={'Bodyweight ('+profile.units+')'} keyboardType="decimal-pad" editable={!busy}
                value={text ?? displayWeight(profile.bodyweight_kg,profile.units)} onChangeText={change} /></View>
            </>}
            {step === 3 && <Choices label="Workout split" options={['Push/Pull/Legs','Upper/Lower','Full Body','Bro Split','Custom Split']}
              value={profile.split_type} disabled={busy} onSelect={split_type => set({ ...profile, split_type })} />}
            {step === 4 && <WeeklyGoal goal={profile.weekly_goal} disabled={busy} onSelect={weekly_goal => set({ ...profile, weekly_goal })} />}
          </Animated.View>
          {!!error && <Text accessibilityRole="alert" style={{ color:colors.error }}>{error}</Text>}
          <View className="gap-2">
            <Action label={busy ? 'Saving…' : step === 6 ? 'Go to Home' : 'Next'} disabled={busy} onPress={() => move('next')} />
            {step > 0 && <Pressable accessibilityRole="button" disabled={busy} className="min-h-14 items-center justify-center" onPress={() => move('back')}>
              <Text className="font-semibold" style={{ color:colors.accent }}>Back</Text>
            </Pressable>}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
