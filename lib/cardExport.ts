import { Platform, type View } from 'react-native'
import type { ComponentRef } from 'react'
import { captureRef, releaseCapture } from 'react-native-view-shot'
import * as MediaLibrary from 'expo-media-library'
import * as Sharing from 'expo-sharing'

export async function exportCard(view:ComponentRef<typeof View>, height:number, save:boolean) {
  if (save) {
    // Android 11+ lets apps add their own images without reading the library.
    if (Platform.OS !== 'android' || Platform.Version < 30) {
      const permission = await MediaLibrary.requestPermissionsAsync(true)
      if (!permission.granted) return 'Allow saving photos in device Settings, or use Share instead.'
    }
  } else if (!await Sharing.isAvailableAsync()) {
    return 'Sharing is unavailable on this device. Try Save instead.'
  }
  const file = await captureRef(view, {
    format:'png', result:'tmpfile',
    ...(Platform.OS === 'android' ? { width:1080, height:height*2 } : { useRenderInContext:true }),
  })
  // ViewShot returns an absolute path on iOS and a file URL on Android.
  const uri = file.startsWith('/') ? 'file://' + file : file
  try {
    if (save) {
      await MediaLibrary.Asset.create(uri)
      return 'Saved to your photo library.'
    }
    await Sharing.shareAsync(uri, { mimeType:'image/png', UTI:'public.png', dialogTitle:'Share workout' })
    return ''
  } finally {
    // Android can return from the chooser before the destination has read the stream.
    if (save) releaseCapture(file)
    else setTimeout(() => releaseCapture(file), 60000)
  }
}
