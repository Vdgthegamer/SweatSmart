import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AppState } from 'react-native'
import { useActiveWorkout } from './activeWorkout'
import { useAuth } from './auth'
import { useGoals } from './goalState'
import { outbox, SyncRevision } from './localWorkouts'
import { useNotifications } from './notifications'
import { uploadResult, type Request, type Upload } from './outbox'

const errors = {
  conflict:'A different workout already uses this ID. The saved version was left unchanged.',
  migration:'Workout logging needs migration 022_workout_notes.sql.',
  rejected:'Workout upload declined. Check the signed-in account and database setup.',
}

function useQueue() {
  const { client, session } = useAuth()
  const owner = session?.user.id
  const { draft, retryHistory } = useActiveWorkout()
  const ready = draft!==undefined
  const { refresh } = useNotifications()
  const { reload } = useGoals()
  const [version,bump] = useState(0)
  const [pending,setPending] = useState<Request[]>([])
  const [problem,fail] = useState('')
  const [syncing,setSyncing] = useState(false)
  const running = useRef(false)

  const upload = useCallback(async(row:Request):Promise<Upload>=>{
    if (row.p_owner!==owner) return 'rejected'
    const controller = new AbortController()
    const timer = setTimeout(()=>controller.abort(),8500)
    try {
      const {data,error,status} = await client.rpc('log_session_notes',row).abortSignal(controller.signal)
      return uploadResult(row.p_id,status,error?.code,data)
    } catch { return 'offline' }
    finally { clearTimeout(timer) }
  },[client,owner])

  const retry = useCallback(async()=>{
    if (!owner || !ready || running.current) return
    running.current=true
    let changed=false
    try {
      const rows = await outbox.list(owner)
      setPending(rows)
      fail('')
      if (rows.length) setSyncing(true)
      for (const row of rows) {
        const result = await upload(row)
        if (result==='offline') break
        if (result!=='saved') {
          fail(errors[result])
          continue
        }
        setPending(await outbox.remove(owner,row.p_id))
        changed=true
      }
    } catch { fail('Could not access pending workouts on this device. Retry before clearing app data.') }
    finally {
      running.current=false
      setSyncing(false)
      if (changed) {
        bump(n=>n+1)
        retryHistory()
        refresh()
        void reload()
      }
    }
  },[owner,ready,upload,refresh,reload,retryHistory])

  useEffect(()=>{
    void retry()
    const listener=AppState.addEventListener('change',state=>{ if(state==='active') void retry() })
    return ()=>listener.remove()
  },[retry])
  const count=pending.length
  useEffect(()=>{
    if (!count) return
    const timer=setInterval(()=>{ if (AppState.currentState==='active') void retry() },20000)
    return ()=>clearInterval(timer)
  },[retry,count])

  async function finish(row:Request) {
    const result = await upload(row)
    if (result==='saved') return {queued:false}
    if (result!=='offline') return {error:errors[result]}
    try {
      setPending(await outbox.add(row))
      return {queued:true}
    } catch {
      return {error:'Could not save offline. Keep this draft and retry when connected.'}
    }
  }
  return {pending,version,problem,syncing,retry,finish}
}
const Context = createContext<ReturnType<typeof useQueue> | null>(null)
export function SyncProvider({children}:{children:ReactNode}) {
  const value = useQueue()
  return <Context.Provider value={value}><SyncRevision.Provider value={value.version}>{children}</SyncRevision.Provider></Context.Provider>
}
export function useSync() {
  const value = useContext(Context)
  if (!value) throw new Error('Missing sync provider')
  return value
}
