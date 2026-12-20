import { pendingKey } from './account'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AppState } from 'react-native'
import { useActiveWorkout } from './activeWorkout'
import { useAuth } from './auth'
import { allowed, replaceAlerts, restAlert } from './localAlerts'
import { preferences, weekly, type Preferences } from './reminders'
import { loadTraining } from './useTraining'

const denied = 'Notifications are blocked. Allow them in your phone settings, then retry.'
const schedulingError = 'Could not update phone alerts. Check notification permissions and retry.'

function useSchedules() {
  const { client, session } = useAuth()
  const user = session?.user.id
  const key = pendingKey(user ?? '')
  const { draft } = useActiveWorkout()
  const [prefs, set] = useState<Preferences>()
  const [busy, wait] = useState(false)
  const [error, fail] = useState('')
  const [attempt, bump] = useState(0)
  const refresh = useCallback(() => bump(n=>n+1),[])
  const [revision, revise] = useState(0)
  const version = useRef(0)
  const changing = useRef(false)
  const deadline = draft?.restUntil
  const outstanding = useRef<Preferences | null>(null)

  const persist = useCallback(async (next:Preferences) => {
    const { error } = await client.from('profiles').update({notification_preferences:next})
      .eq('id',user).select('id').single()
    if (error) throw error
    await AsyncStorage.removeItem(key)
    outstanding.current = null
  },[client,key,user])

  const retry = useCallback(()=>revise(n=>n+1),[])
  useEffect(() => {
    if (!user) {
      void replaceAlerts('all').catch(()=>{})
      return
    }
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active' && !changing.current) retry()
    })
    return () => listener.remove()
  },[user,retry])

  useEffect(() => {
    if (!user || changing.current) return
    let live = true
    const readVersion = version.current
    async function load() {
      try {
        const raw = await AsyncStorage.getItem(key)
        if (!live || changing.current || readVersion !== version.current) return
        const pending = outstanding.current ?? (raw && preferences(JSON.parse(raw)))
        if (pending) {
          changing.current = true
          wait(true)
          set(pending)
          try { await persist(pending) }
          finally { changing.current = false; wait(false) }
        }
        const { data, error } = await client.from('profiles').select('notification_preferences')
          .eq('id',user).single<{notification_preferences:Preferences}>()
        if (!live || changing.current || readVersion !== version.current) return
        if (error) throw error
        fail('')
        set(preferences(data.notification_preferences))
      } catch { if (live && !changing.current) fail('Could not sync reminders. Check your connection and retry.') }
    }
    void load()
    return () => { live = false }
  },[user,key,client,persist,revision])

  async function change(next:Preferences, enabling = false) {
    if (changing.current) return
    version.current++
    changing.current = true
    wait(true)
    fail('')
    try {
      if (enabling && !(await allowed(true))) {
        fail(denied)
        return
      }
      // Apply locally before network I/O. Pending changes take priority over stale
      // server settings after a failed sync, including when disabling offline.
      outstanding.current = next
      set(next)
      await AsyncStorage.setItem(key,JSON.stringify(next))
      await persist(next)
    } catch { fail('Could not sync settings. Retry before leaving this device.') }
    finally { changing.current = false; wait(false) }
  }

  useEffect(() => {
    if (!prefs) return
    void restAlert(prefs.rest ? deadline : null).catch(()=>fail(schedulingError))
  },[prefs,deadline])

  useEffect(() => {
    if (!prefs) return
    let live = true
    async function apply(p:Preferences) {
      if (!p.workout) await replaceAlerts('training')
      const enabled = p.rest || p.workout || p.goal || p.summary
      const granted = enabled && await allowed()
      if (!live) return
      if (enabled && !granted) fail(denied)
      if (p.workout) await replaceAlerts('training', granted ? p : undefined)
    }
    void apply(prefs).catch(()=>fail(schedulingError))
    return () => { live = false }
  },[prefs])

  useEffect(() => {
    if (!user || !prefs) return
    const controller = new AbortController()
    const { signal } = controller
    async function apply(id:string,p:Preferences) {
      // Clear stale nudges before fetching: meeting a goal or disabling a
      // reminder must not leave an obsolete snapshot queued.
      await replaceAlerts('weekly')
      if ((!p.goal && !p.summary) || !await allowed() || signal.aborted) return
      const data = await loadTraining(client,id,signal)
      if (signal.aborted) return
      fail(previous => previous.startsWith('Set a weekly') ? '' : previous)
      if (p.goal && !data.goal) fail('Set a weekly training goal to receive goal reminders.')
      if (!signal.aborted) await replaceAlerts('weekly',p,weekly(p,data,new Date()))
    }
    void apply(user,prefs).catch(()=>{ if (!signal.aborted) fail('Could not refresh weekly reminders. Retry when connected.') })
    return () => controller.abort()
  },[client,user,prefs,attempt])
  return { prefs, busy, error, change, refresh, retry }
}

const Context = createContext<ReturnType<typeof useSchedules> | null>(null)
export function NotificationProvider({children}:{children:ReactNode}) {
  return <Context.Provider value={useSchedules()}>{children}</Context.Provider>
}
export function useNotifications() {
  return useContext(Context)!
}
