import type { Activity } from './activities'
import { duration } from './history.ts'
import { privateNotes, type workoutPayload } from './workout.ts'
import type { WorkoutSession } from './workoutSession'

export const cacheKey = (id:string) => 'sweatsmart.setupCache.v1.'+id
export const queueKey = (owner:string) => 'sweatsmart.outbox.v1.'+owner

// Freeze the request when Finish is tapped. Replay the same UUID, times and units.
export function sessionRequest(owner:string, draft:WorkoutSession,
  payload:NonNullable<ReturnType<typeof workoutPayload>['payload']>, now:Date) {
  return {
    ...payload, p_owner:owner, ...privateNotes(draft), p_activities:draft.activities ?? [] as Activity[],
    seconds:duration(draft.beganAt,now.getTime()), local_minute:now.getHours()*60+now.getMinutes(),
    source_id:draft.routineId ?? null, source_template:draft.template ?? null,
  }
}
export type Request = ReturnType<typeof sessionRequest>
type Storage = {
  getItem:(key:string)=>Promise<string|null>
  setItem:(key:string,value:string)=>Promise<void>
  removeItem:(key:string)=>Promise<void>
}

export function createOutbox(storage:Storage) {
  // Serialize read-modify-write operations, but never hold this lock during network I/O.
  let pending = Promise.resolve()
  function lock<T>(run:()=>Promise<T>) {
    const work = pending.then(run)
    pending = work.then(()=>{},()=>{})
    return work
  }
  async function read(owner:string):Promise<Request[]> {
    const raw = await storage.getItem(queueKey(owner))
    if (raw===null) return []
    const list:Request[] = JSON.parse(raw)
    if (!Array.isArray(list) || list.some(row=>row?.p_owner!==owner || !row.p_id || !Array.isArray(row.p_sets))) {
      throw new Error('Unreadable pending workouts')
    }
    return list
  }
  return {
    list:(owner:string)=>lock(()=>read(owner)),
    add:(row:Request)=>lock(async()=>{
      const rows = await read(row.p_owner)
      if (rows.some(r=>r.p_id===row.p_id)) throw new Error('Already queued')
      const next = [...rows,row]
      const data = JSON.stringify(next)
      // Stay below older Android SQLite cursor limits and keep the draft on failure.
      if (data.length>600000) throw new Error('Sync pending sessions before saving more')
      await storage.setItem(queueKey(row.p_owner),data)
      return next
    }),
    remove:(owner:string,id:string)=>lock(async()=>{
      const next = (await read(owner)).filter(row=>row.p_id!==id)
      if (next.length) await storage.setItem(queueKey(owner),JSON.stringify(next))
      else await storage.removeItem(queueKey(owner))
      return next
    }),
    clear:(owner:string)=>lock(()=>storage.removeItem(queueKey(owner))),
  }
}

export type Upload = 'saved' | 'offline' | 'conflict' | 'migration' | 'rejected'
export function uploadResult(id:string, status:number, code?:string, result?:unknown):Upload {
  if (!code && result===id) return 'saved'
  if (code==='PT409') return 'conflict'
  if (code==='PGRST202') return 'migration'
  if (!status || status===408 || status===429 || status>=500) return 'offline'
  return 'rejected'
}
