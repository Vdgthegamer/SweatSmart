import { useRouter } from 'expo-router'
import type { ReactNode } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useTheme } from '../lib/theme'
import { Action } from './Action'

export function DetailScreen({ title, failed, retry, loading, children }: {
  title: string; failed?: boolean; retry?: () => void; loading?: boolean; children: ReactNode
}) {
  const { colors } = useTheme()
  const router = useRouter()
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerClassName="gap-4 px-5 pb-8">
        <Pressable accessibilityRole="button" className="min-h-[44px] justify-center py-3" onPress={() => router.canGoBack() ? router.back() : router.replace('/')}>
          <Text className="font-semibold" style={{ color: colors.accent }}>‹ Back</Text>
        </Pressable>
        <Text accessibilityRole="header" className="text-3xl font-bold" style={{ color: colors.text }}>{title}</Text>
        {failed && retry ? <Action label="Couldn’t load data · Retry" disabled={false} onPress={retry} />
          : loading ? <ActivityIndicator color={colors.accent} /> : children}
      </ScrollView>
    </SafeAreaView>
  )
}
