import { Text, View } from 'react-native'

export function Placeholder({ title }: { title: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-slate-50">
      <Text accessibilityRole="header" className="text-3xl font-bold text-slate-950">{title}</Text>
    </View>
  )
}
