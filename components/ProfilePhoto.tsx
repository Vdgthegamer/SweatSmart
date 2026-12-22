import { useState } from 'react'
import { Alert, Pressable, Text, View } from 'react-native'
import { launchImageLibraryAsync } from 'expo-image-picker'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import { avatarLimit } from '../lib/athlete'
import { useTheme } from '../lib/theme'

export function ProfilePhoto({ change, disabled, hasPhoto, onBusy }: {
  onBusy: (value:boolean) => void
  change: (avatar:string | null) => void; disabled:boolean; hasPhoto:boolean
}) {
  const { colors } = useTheme()
  const [busy, wait] = useState(false)
  async function choose() {
    onBusy(true)
    wait(true)
    try {
      const result = await launchImageLibraryAsync({ mediaTypes:['images'], allowsEditing:true, aspect:[1,1] })
      if (result.canceled) return
      const image = await ImageManipulator.manipulate(result.assets[0].uri)
        .resize({width:256, height:256}).renderAsync()
      const { base64 } = await image.saveAsync({ format:SaveFormat.JPEG, compress:0.75, base64:true })
      if (!base64 || base64.length > avatarLimit) throw new Error()
      change(base64)
    } catch {
      Alert.alert('Could not use this photo', 'Try another image from your photo library.')
    } finally {
      onBusy(false)
      wait(false)
    }
  }
  return (
    <View className="flex-row flex-wrap gap-3">
      <Pressable accessibilityRole="button" disabled={busy || disabled} onPress={choose} className="min-h-[44px] justify-center">
        <Text className="font-bold" style={{ color:colors.accent }}>{busy ? 'Preparing photo…' : hasPhoto ? 'Change photo' : 'Choose photo'}</Text>
      </Pressable>
      {hasPhoto && <Pressable accessibilityRole="button" disabled={busy || disabled} onPress={() => change(null)}
        className="min-h-[44px] justify-center">
        <Text style={{ color:colors.error }}>Remove photo</Text>
      </Pressable>}
    </View>
  )
}
