import { isLoaded } from 'expo-font'
import { useId, type ReactNode } from 'react'
import { StyleSheet, Text, View, type TextProps } from 'react-native'
import Svg, { Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { useTheme } from '../lib/theme'

export const displayFont = { BarlowSport: require('../assets/fonts/BarlowCondensed-ExtraBoldItalic.ttf') }
export const logoPath = 'M858 202 786 426 741 351 420 493H722Q743 493 754 512L780 556Q792 576 778 596L624 820H166L278 676H529L601 608H280Q255 608 246 589Q238 574 247 556L317 412Q325 395 346 387L679 272 628 239Z'

export function Mark({ color, size=30 }: { color:string; size?:number }) {
  return <Svg width={size} height={size} viewBox="150 140 730 730" accessible={false}>
    <Path d={logoPath} fill={color} />
  </Svg>
}

export function Display({ size=42, style, ...props }: TextProps & { size?:number }) {
  return <Text {...props} style={[
    isLoaded('BarlowSport') ? { fontFamily:'BarlowSport' } : { fontStyle:'italic', fontWeight:'900' },
    { fontSize:size, lineHeight:Math.ceil(size*1.13), textTransform:'uppercase', includeFontPadding:false, paddingRight:4 },
    style,
  ]} />
}

export function PageTitle({title,children}:{title:string;children?:ReactNode}) {
  const {colors}=useTheme()
  return <View className="flex-row flex-wrap items-center justify-between gap-2">
    <View className="max-w-full flex-row items-center gap-3">
      <Mark color={colors.accent} size={32} />
      <Display accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit size={39} style={{color:colors.text,flexShrink:1}}>{title}</Display>
    </View>
    {children}
  </View>
}

// Keep the left side quiet for text. Only the right edge carries the diagonal pattern.
export function Track({ highlight, base, subdued }: { highlight?: string; base?: string; subdued?: boolean }) {
  const {ink} = useTheme()
  const gradient = 'track' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const color = highlight ?? ink.mint
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, subdued && { opacity: 0.55 }]}>
    <Svg width="100%" height="100%" viewBox="0 0 360 200" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id={gradient} x1="0%" y1="100%" x2="100%" y2="0%">
          <Stop offset="0" stopColor={ink.carbon}/>
          <Stop offset=".63" stopColor={base ?? ink.forest}/>
          <Stop offset="1" stopColor={color} stopOpacity=".36"/>
        </LinearGradient>
      </Defs>
      <Rect width={360} height={200} fill={base ?? ink.forest}/>
      <Rect width={360} height={200} fill={`url(#${gradient})`}/>
      <G fill={color}>
        <Path d="M260 0H342L238 200H156Z" opacity=".09"/>
        <Path d="M354 0H390L286 200H250Z" opacity=".26"/>
        <Path d="M237 0H246L142 200H133Z" opacity=".12"/>
        {Array.from({length:12},(_,i)=>
          <Path key={i} d="M300 0h2L198 200h-2Z" transform={'translate('+i*8+' 0)'} opacity=".15"/>)}
      </G>
    </Svg>
  </View>
}

export function Score({ label, value, total, tint }: {
  label: string; value: number; total?: number | null; tint?: string
}) {
  const { ink } = useTheme()
  return (
    <View accessible accessibilityLabel={label + ', ' + value + (total ? ' of ' + total : '')}>
      <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: ink.white }}>{label}</Text>
      <View className="flex-row flex-wrap items-baseline">
        <Display size={52} style={{ color: tint ?? ink.mint }}>{value}</Display>
        {!!total && <Display size={32} style={{ color: ink.white }}> / {total}</Display>}
      </View>
    </View>
  )
}
