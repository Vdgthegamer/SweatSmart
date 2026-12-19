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
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#115e59',
        tabBarInactiveTintColor: '#475569',
        tabBarLabelStyle: { fontSize: 10 },
        tabBarLabelPosition: 'below-icon',
      }}
    >
      {tabs.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons name={focused ? icon : `${icon}-outline`} color={typeof color === 'string' ? color : undefined} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  )
}
