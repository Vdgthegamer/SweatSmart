import { useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Mark } from '../../components/Brand'
import { TabIndicator } from '../../components/TabIndicator'
import { useReducedMotion } from 'react-native-reanimated'
import { useTheme } from '../../lib/theme'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Tabs } from 'expo-router'

export const unstable_settings = { initialRouteName: 'index' }

const tabs = [
  ['achievements', 'Achievements', 'trophy'],
  ['learn', 'Learn', 'book'],
  ['index', 'Home', 'home'],
  ['stats', 'Stats', 'stats-chart'],
  ['settings', 'Settings', 'settings'],
] as const

export default function TabLayout() {
  const reduced = useReducedMotion()
  const { bottom } = useSafeAreaInsets()
  const { width, fontScale } = useWindowDimensions()
  const compact = width / fontScale < 480
  const { colors } = useTheme()
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: reduced ? 'none' : 'shift',
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: {
          height: 62 + bottom, paddingTop: 4, paddingBottom: bottom + 5,
          backgroundColor: colors.card, borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
        tabBarLabelPosition: 'below-icon',
      }}
    >
      {tabs.map(([name, title, icon], index) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarBackground: () => <TabIndicator index={index} count={tabs.length} />,
            tabBarAccessibilityLabel: title,
            tabBarLabel: name === 'achievements' && compact ? 'Badges' : title,
            tabBarIcon: ({ size, focused }) => (
              <View className="h-8 w-12 items-center justify-center rounded-full"
                style={focused && { backgroundColor: colors.accent + '1C' }}>
                {name === 'index'
                  ? <Mark color={focused ? colors.accent : colors.muted} size={size} />
                  : <Ionicons name={focused ? icon : `${icon}-outline`} color={focused ? colors.accent : colors.muted} size={size - 2} />}
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  )
}
