import { accents, accentColor, isAccent, type Accent } from './accents'
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router'
import * as SecureStore from 'expo-secure-store'
import { StatusBar } from 'expo-status-bar'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { Alert, useColorScheme } from 'react-native'

const shared = { scrim: '#00000066', danger: '#C82032', onDanger: '#FFFFFF' }
const palettes = {
  light: {
    ...shared,
    background: '#F5F7F6', card: '#FFFFFF', text: '#18231F', muted: '#52655D',
    gold: '#995700', violet: '#773ABE', coral: '#BE3947',
    support: '#3864C4', accent: accents.Classic[0], onAccent: '#FFFFFF', border: '#CCD9D3', error: '#B42333',
  },
  dark: {
    ...shared,
    background: '#0B100E', card: '#19211E', text: '#F8FAF9', muted: '#B3C4BC',
    gold: '#FFCB63', violet: '#C2A2FF', coral: '#FF8994',
    support: '#83B4FF', accent: accents.Classic[1], onAccent: '#062A20', border: '#394A43', error: '#FF959F',
  },
}

type Mode = keyof typeof palettes
const key = 'sweatsmart.theme'
const accentKey = 'sweatsmart.accent'
function readAccent(): Accent {
  try {
    const value = SecureStore.getItem(accentKey)
    if (isAccent(value)) return value
  } catch { /* Use the default palette when storage is unavailable. */ }
  return 'Classic'
}
const Theme = createContext<{
  colors: Omit<typeof palettes.light,'accent'> & { accent:string }
  accent: Accent
  applyAccent: (value: Accent) => void
  ink: typeof dashboard
  dark: boolean
  toggle: (dark: boolean) => void
} | null>(null)

export function useTheme() {
  const theme = useContext(Theme)
  if (!theme) throw new Error('Theme provider missing')
  return theme
}

// Read a single local preference before mounting even the session loading screen.
function readMode(): Mode | null {
  try {
    const mode = SecureStore.getItem(key)
    if (mode === 'light' || mode === 'dark') return mode
  } catch {
    // Device storage may be unavailable. Follow the system until the next toggle.
  }
  return null
}

export function AppTheme({ children }: { children: ReactNode }) {
  const system = useColorScheme()
  const [choice, setChoice] = useState(readMode)
  const dark = (choice ?? system) === 'dark'
  const [accent, setAccent] = useState(readAccent)
  const colors = { ...(dark ? palettes.dark : palettes.light), accent:accentColor(accent,dark) }
  // Keep the secondary data color distinct for the heatmap and rest days.
  if (accent === 'Monochrome') {
    colors.gold = colors.accent
    colors.violet = colors.accent
    colors.coral = colors.accent
  }
  const [plate,mint,forest] = accents[accent]
  const ink = accent === 'Classic' ? dashboard : {
    ...dashboard, forest, mint, rim:mint, plate, soft:dashboard.white, shadow:plate, deep:forest,
  }
  function applyAccent(value: Accent) {
    setAccent(value)
    try {
      SecureStore.setItem(accentKey, value)
    } catch {
      Alert.alert('Accent changed for now', 'Could not save this accent on your device.')
    }
  }
  const base = dark ? DarkTheme : DefaultTheme

  function toggle(enabled: boolean) {
    const mode = enabled ? 'dark' : 'light'
    setChoice(mode)
    try {
      SecureStore.setItem(key, mode)
    } catch {
      Alert.alert('Theme changed for now', 'Could not save your choice on this device.')
    }
  }

  return (
    <Theme.Provider value={{ colors, dark, toggle, accent, applyAccent, ink }}>
      <ThemeProvider value={{ ...base, colors: { ...colors, primary: colors.accent, notification: colors.error } }}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        {children}
      </ThemeProvider>
    </Theme.Provider>
  )
}

export const heat = ['#2667DB', '#359AE7', '#38C4CA', '#F4D154', '#FB913D', '#F45232', '#DC202C']


export const badgeColors = {
  ink: '#111B33', shine: '#FFFFFF',
  metals: {
    Legendary: ['#FFF1AE','#FF91E7','#7024C9'],
    Diamond: ['#FFFFFF','#85EBFF','#3772EB'],
    Bronze: ['#FFE2B8', '#ED9458', '#944526'],
    Silver: ['#FFFFFF', '#C7DDF7', '#6380AA'],
    Gold: ['#FFF9B0', '#FFC636', '#BB6408'],
  },
  enamel: {
    giant: ['#97B8D6','#26354F'], phoenix: ['#FFAA3C','#BE182D'],
    records: ['#AE69F4','#442199'], sun: ['#FFB838','#E65614'],
    owl: ['#6978FF','#131D60'], legs: ['#F87C5A','#812030'],
    explorer: ['#42DEC0','#045D62'], goals: ['#FF6257','#950839'],
    schedule: ['#36C6FF','#2040A3'], months: ['#85FBFD','#3A5DF6'],
    secret: ['#C66DFE','#401467'],
    workouts: ['#28ECD2', '#00575D'],
    sets: ['#6CCFFF', '#1938AC'],
    exercises: ['#D692FF', '#5620A8'],
    weeks: ['#FFAE38', '#C01D39'],
  },
} as const

export const dashboard = {
  carbon: '#081512', forest: String(accents.Classic[2]), deep: '#062721', mint: '#81F4C4', white: '#FFFFFF',
  soft: '#C0E6D8', rim: '#31B98B', plate: '#0F755D', shadow: '#084C40',
}

// Exported artwork keeps its own contrast regardless of the phone's light/dark mode.
export const cardInk = {
  white: '#FFFFFF', ink: '#12221F', night: '#061714', black: '#050708', paper: '#FFFCF1',
  slate: '#54756E', silver: '#B5C5C2', gold: '#FFDC8F', bronze: '#946021', shine: '#FFF3C5',
  umber: '#46290D', goldNight: '#100D09', checker: '#475052', checkerDark: '#363D40',
}
