import { Toggle } from './Toggle'
import DateTimePicker from '@react-native-community/datetimepicker'
import { useState } from 'react'
import { ActivityIndicator, Linking, Platform, Pressable, Text, View } from 'react-native'
import { useNotifications } from '../lib/notifications'
import { weekdays } from '../lib/reminders'
import { useTheme } from '../lib/theme'
import { SettingsGroup } from './SettingsGroup'

const labels = { rest:'Rest timer', workout:'Workout reminders', goal:'Weekly goal reminder', summary:'Sunday summary' }
const keys = ['rest','workout','goal','summary'] as const
type Time = 'workoutTime'|'summaryTime'|'goalTime'

export function NotificationSettings() {
  const { colors, dark } = useTheme()
  const { prefs:p, busy, error, retry, change } = useNotifications()
  const [open, set] = useState<Time>()
  return (
    <SettingsGroup title="Notifications">
      <View className="px-4 py-2">
        {!p && !error && <ActivityIndicator color={colors.accent} />}
        {p && keys.map(key => {
          const field:Time = key === 'workout' ? 'workoutTime' : key === 'goal' ? 'goalTime' : 'summaryTime'
          const time = new Date()
          time.setHours(Math.floor(p[field]/60),p[field]%60,0,0)
          return (
            <View key={key} className="py-2">
              <View className="min-h-[44px] flex-row items-center gap-2">
                <Text className="flex-1 text-base font-semibold" style={{ color:colors.text }}>{labels[key]}</Text>
                <Toggle label={labels[key]} disabled={busy} value={p[key]}
                  onChange={value => { set(undefined); void change({...p,[key]:value},value) }} />
              </View>
              {p[key] && key !== 'rest' && <>
                {key !== 'summary' && (
                  <View className="flex-row flex-wrap gap-1">
                    {weekdays.map((label,i) => {
                      const selected = key === 'goal' ? p.evening === i : p.days.includes(i)
                      return (
                        <Pressable key={label} accessibilityRole="button" accessibilityState={{selected}}
                          disabled={busy || (key === 'workout' && selected && p.days.length === 1)}
                          className="min-h-[44px] min-w-[44px] items-center justify-center rounded-xl px-3"
                          style={{ backgroundColor:selected ? colors.accent : colors.background }}
                          onPress={() => void change(key === 'goal' ? {...p,evening:i}
                            : {...p,days:selected ? p.days.filter(d=>d!==i) : [...p.days,i]})}>
                          <Text style={{ color:selected ? colors.onAccent : colors.text }}>{label}</Text>
                        </Pressable>
                      )
                    })}
                  </View>
                )}
                <Pressable disabled={busy} className="min-h-[44px] justify-center py-3" onPress={() => set(open === field ? undefined : field)}>
                  <Text style={{ color:colors.accent }}>Time · {time.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })} ▾</Text>
                </Pressable>
                {open === field && <DateTimePicker mode="time" value={time} themeVariant={dark ? 'dark':'light'}
                  display={Platform.OS === 'ios' ? 'compact' : 'default'} onDismiss={() => set(undefined)}
                  onValueChange={(_,d) => {
                    set(undefined)
                    void change({...p,[field]:d.getHours()*60+d.getMinutes()})
                  }} />}
              </>}
            </View>
          )
        })}
        {!!error && <View>
          <Text accessibilityRole="alert" style={{ color:colors.error }}>{error}</Text>
          <Pressable disabled={busy} className="min-h-[44px] justify-center py-3" onPress={retry}><Text style={{ color:colors.accent }}>Retry</Text></Pressable>
          <Pressable className="min-h-[44px] justify-center py-3" onPress={() => Linking.openSettings()}><Text style={{ color:colors.accent }}>Open phone settings</Text></Pressable>
        </View>}
      </View>
    </SettingsGroup>
  )
}
