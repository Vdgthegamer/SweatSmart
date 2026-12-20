import * as N from 'expo-notifications'
import { Platform } from 'react-native'
import { workoutDays, type Preferences, type Reminder } from './reminders'

const channelId = 'sweatsmart'
const prefix = channelId + '-'
const restId = prefix + 'rest'
const type = N.SchedulableTriggerInputTypes

N.setNotificationHandler({ handleNotification: async ({ request }) => {
  const show = request.identifier !== restId
  return { shouldShowBanner:show, shouldShowList:show, shouldPlaySound:show, shouldSetBadge:false }
} })

export async function allowed(prompt = false) {
  if (Platform.OS === 'android') {
    await N.setNotificationChannelAsync(channelId,{ name:'Training', importance:N.AndroidImportance.HIGH })
  }
  const status = await N.getPermissionsAsync()
  return status.granted || (prompt && status.canAskAgain && (await N.requestPermissionsAsync()).granted)
}

// Serialize changes so a slow schedule cannot finish after a newer cancellation.
let tail = Promise.resolve()
function enqueue(task:()=>Promise<void>) {
  const result = tail.then(task)
  tail = result.catch(()=>{})
  return result
}

export function restAlert(deadline?:number | null) {
  return enqueue(async () => {
    await N.cancelScheduledNotificationAsync(restId)
    if (deadline && deadline > Date.now()) {
      await N.scheduleNotificationAsync({ identifier:restId,
        content:{ title:'Rest complete', body:'Ready for your next set?', sound:'default' },
        trigger:{ type:type.DATE, date:deadline, channelId } })
    }
  })
}

export function replaceAlerts(group:'weekly'|'training'|'all', p?:Preferences, alerts:Reminder[] = []) {
  return enqueue(async () => {
    const requests = await N.getAllScheduledNotificationsAsync()
    const matching = requests.filter(({identifier:id}) => id.startsWith(prefix) &&
      (group === 'all' || id.startsWith(prefix+group+'-')))
    await Promise.all(matching.map(r => N.cancelScheduledNotificationAsync(r.identifier)))
    if (!p) return
    if (group === 'training') {
      for (const day of workoutDays(p)) {
        await N.scheduleNotificationAsync({ identifier:prefix+'training-'+day.weekday,
          content:{title:'Time to train',body:'Start your workout in SweatSmart.',sound:'default'},
          trigger:{ type:type.WEEKLY, ...day, channelId } })
      }
    }
    for (const a of alerts) {
      if (+a.date <= Date.now()) continue
      await N.scheduleNotificationAsync({ identifier:prefix+'weekly-'+a.id,
        content:{title:a.title,body:a.body,sound:'default'},
        trigger:{type:type.DATE,date:a.date,channelId} })
    }
  })
}
