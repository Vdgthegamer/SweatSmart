import Ionicons from '@expo/vector-icons/Ionicons'
import type { ComponentProps, ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import { isPhoto } from '../../lib/shareCard'
import { accentNames } from '../../lib/accents'
import { useTheme } from '../../lib/theme'
import { color, type Art } from './Artwork'

type Icon = ComponentProps<typeof Ionicons>['name']

export function Chip({ label, active, icon, press, disabled, tall }: {
  label:string; active?:boolean; icon?:Icon; press:()=>void; disabled?:boolean; tall?:boolean
}) {
  const { colors } = useTheme()
  const tint = active ? colors.onAccent : colors.text
  return (
    <Pressable accessibilityRole="button" accessibilityState={{selected:active}} disabled={disabled}
      className="min-h-[44px] max-w-full flex-row items-center justify-center gap-2 rounded-xl border px-3 py-2 active:opacity-70 disabled:opacity-40"
      style={{ flexGrow:tall ? 1 : 0, backgroundColor:active ? colors.accent : colors.card, borderColor:active ? colors.accent : colors.border }}
      onPress={press}>
      {icon && <Ionicons name={icon} size={18} color={tint} />}
      <Text className="shrink text-center font-semibold" style={{color:tint}}>{label}</Text>
    </Pressable>
  )
}

export function Group({ label, children }: { label?:string; children:ReactNode }) {
  const { colors } = useTheme()
  return (
    <View className="gap-2">
      {label && <Text className="font-semibold" style={{color:colors.text}}>{label}</Text>}
      <View className="flex-row flex-wrap gap-2">{children}</View>
    </View>
  )
}

export function DesignPicker({ art, select, options }: {
  art:Art; select:(style:Art['style'])=>void; options:Art['style'][]
}) {
  const icons: Record<Art['style'],Icon> = {
    'Muscle map':'body-outline', 'Gym receipt':'receipt-outline', 'Personal record':'trophy-outline',
    Minimal:'image-outline', Glass:'albums-outline', 'Photo map':'person-outline',
  }
  const { colors } = useTheme()
  return (
    <View className="gap-2 px-4">
      {[false,true].map(photo => (
        <View key={String(photo)} className="flex-row gap-2">
          {options.filter(s => isPhoto(s) === photo).map(style => {
            const selected = art.style === style
            const tint = selected ? colors.accent : colors.muted
            return (
              <Pressable key={style} accessibilityRole="button" accessibilityState={{selected}}
                accessibilityLabel={style} className="min-h-[56px] flex-1 items-center justify-center gap-1 rounded-xl border px-1 py-2"
                style={{ backgroundColor:selected ? colors.accent+'16' : colors.card,
                  borderColor:selected ? colors.accent : colors.border }} onPress={() => select(style)}>
                <Ionicons name={icons[style]} size={19} color={tint} />
                <Text className="text-center text-xs font-semibold" style={{color:selected ? tint : colors.text}}>
                  {style}
                </Text>
              </Pressable>
            )
          })}
        </View>
      ))}
    </View>
  )
}

export function Palette({ art, select }: { art:Art; select:(accent:Art['accent'])=>void }) {
  const { colors } = useTheme()
  return (
    <Group label={'Color · ' + art.accent}>
      {accentNames.map(name => (
        <Pressable key={name} accessibilityRole="radio" accessibilityLabel={name}
          accessibilityState={{checked:art.accent===name}} onPress={() => select(name)}
          className="h-[44px] w-[44px] items-center justify-center rounded-full border-2"
          style={{borderColor:name===art.accent ? colors.text : colors.border}}>
          <View className="h-8 w-8 rounded-full" style={{backgroundColor:color(name)}} />
        </Pressable>
      ))}
    </Group>
  )
}
