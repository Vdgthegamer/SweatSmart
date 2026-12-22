import { TabIndicator } from '../../components/TabIndicator'
import { useReducedMotion } from 'react-native-reanimated'
import { useCompactLayout } from '../../lib/useCompactLayout'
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
  const compact = useCompactLayout()
  const { colors } = useTheme()
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: reduced ? 'none' : 'shift',
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 10 },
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
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons name={focused ? icon : `${icon}-outline`} color={typeof color === 'string' ? color : undefined} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  )
}
