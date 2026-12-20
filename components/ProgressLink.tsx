import { useRouter } from 'expo-router'
import { Pressable, Text } from 'react-native'
import { useTheme } from '../lib/theme'

export function ProgressLink({ id, name, close }: { id: string; name: string; close?: () => void }) {
  const router = useRouter()
  const { colors } = useTheme()
  return (
    <Pressable accessibilityRole="link" className="min-h-[44px] justify-center" onPress={() => {
      close?.()
      router.push({ pathname: '/progress', params: { id, name } })
    }}>
      <Text className="font-semibold" style={{ color: colors.accent }}>View progression ›</Text>
    </Pressable>
  )
}
