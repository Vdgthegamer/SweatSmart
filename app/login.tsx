import { useTheme } from '../lib/theme'
import { useState } from 'react'
import { Keyboard, View, Pressable, ScrollView, Text, TextInput } from 'react-native'
import { FontAwesome } from '@expo/vector-icons'
import { openAuthSessionAsync } from 'expo-web-browser'
import { googleLogin } from '../lib/google'
import { Action } from '../components/Action'
import { useAuth } from '../lib/auth'

export default function Login() {
  const { colors, dark } = useTheme()
  const { client } = useAuth()
  const [register, setRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState<'email' | 'google' | null>(null)
  const busy = pending !== null
  const title = register ? 'Create account' : 'Sign in'

  async function google() {
    if (busy) return
    Keyboard.dismiss()
    setMessage('')
    setPending('google')
    try {
      setMessage(await googleLogin(client.auth, openAuthSessionAsync))
    } finally {
      setPending(null)
    }
  }

  async function submit() {
    if (busy) return
    setPending('email')
    setMessage('')
    const credentials = { email: email.trim(), password }
    try {
      const { data, error } = register
        ? await client.auth.signUp(credentials)
        : await client.auth.signInWithPassword(credentials)
      if (error) {
        setMessage(error.message)
        return
      }
      // A signup with Confirm Email off emits SIGNED_IN. SetupGate handles the
      // first screen, including when a new account skips the login screen.
      if (data.session) return
      if (register) {
        setRegister(false)
        setPassword('')
        setMessage('Email confirmation is enabled. Confirm your email, then sign in.')
      }
    } catch {
      setMessage('Check your connection and try again.')
    } finally {
      setPending(null)
    }
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerClassName="w-full max-w-xl grow self-center justify-center gap-4 px-6 py-14"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
    >
      <Text className="font-bold uppercase tracking-widest" style={{ color: colors.accent }}>SweatSmart</Text>
      <Text accessibilityRole="header" className="mb-3 text-3xl font-bold" style={{ color: colors.text }}>{title}</Text>
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={google}
        className="min-h-[52px] flex-row items-center justify-center gap-3 rounded-xl border px-4 py-3 active:opacity-70 disabled:opacity-50"
        style={{ backgroundColor: colors.card, borderColor: colors.border }}
      >
        <FontAwesome accessible={false} name="google" size={20} color={colors.text} />
        <Text className="shrink text-center text-base font-semibold" style={{ color: colors.text }}>
          {pending === 'google' ? 'Connecting to Google…' : 'Continue with Google'}
        </Text>
      </Pressable>
      <View className="flex-row items-center gap-3">
        <View className="h-px flex-1" style={{ backgroundColor: colors.border }} />
        <Text style={{ color: colors.muted }}>or use email</Text>
        <View className="h-px flex-1" style={{ backgroundColor: colors.border }} />
      </View>
      <TextInput
        accessibilityLabel="Email"
        placeholder="Email"
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        editable={!busy}
        value={email}
        onChangeText={setEmail}
        keyboardAppearance={dark ? 'dark' : 'light'}
        placeholderTextColor={colors.muted}
        style={{ color: colors.text, backgroundColor: colors.card, borderColor: colors.border }}
        className="rounded-xl border p-4 text-base"
      />
      <TextInput
        accessibilityLabel="Password"
        placeholder="Password"
        secureTextEntry
        autoComplete={register ? 'new-password' : 'current-password'}
        editable={!busy}
        value={password}
        onChangeText={setPassword}
        keyboardAppearance={dark ? 'dark' : 'light'}
        placeholderTextColor={colors.muted}
        style={{ color: colors.text, backgroundColor: colors.card, borderColor: colors.border }}
        className="rounded-xl border p-4 text-base"
      />
      {message && <Text accessibilityRole="alert" style={{ color: colors.muted }}>{message}</Text>}
      <Action label={pending === 'email' ? 'Please wait…' : title} disabled={busy || !email.trim() || !password} onPress={submit} />
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        className="min-h-[44px] items-center justify-center py-3"
        onPress={() => {
          setRegister(!register)
          setPassword('')
          setMessage('')
        }}
      >
        <Text className="text-center font-semibold" style={{ color: colors.accent }}>
          {register ? 'Already registered? Sign in' : 'New here? Create an account'}
        </Text>
      </Pressable>
    </ScrollView>
  )
}
