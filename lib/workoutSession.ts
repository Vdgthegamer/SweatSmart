import type { Draft, Exercise, DraftSet, Block } from './workout'

export type Setup = Pick<Draft, 'date' | 'unit' | 'type'> & { exercises: Exercise[]; restSeconds: number }
export type WorkoutSession = Draft & Setup & { startedAt: number; restUntil: number | null }

export function begin(setup: Setup, id: string, now: number): WorkoutSession {
  return { ...setup, id, startedAt: now, restUntil: null, blocks: [] }
}

export function updateBlocks(draft: WorkoutSession, blocks: Block[], completed: boolean, now: number) {
  return { ...draft, blocks, restUntil: completed ? now + draft.restSeconds * 1000 : draft.restUntil }
}

export function elapsedSeconds(start: number, now: number) {
  return Math.max(0, Math.floor((now - start) / 1000))
}

export function remainingSeconds(deadline: number | null, now: number) {
  return deadline === null ? 0 : Math.max(0, Math.ceil((deadline - now) / 1000))
}

export function adjustRest(deadline: number | null, seconds: -15 | 15 | 'skip', now: number) {
  if (seconds === 'skip' || deadline === null) return null
  if (deadline <= now) return deadline
  return Math.max(now, deadline + seconds * 1000)
}

export function clock(seconds: number) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return (hours ? hours + ':' : '') + pad(minutes) + ':' + pad(seconds % 60)
}

function isExercise(e: Exercise) {
  return e && typeof e.id === 'string' && typeof e.name === 'string' && typeof e.primary_muscle === 'string'
    && typeof e.movement_type === 'string' && (e.equipment === null || typeof e.equipment === 'string')
}

function isEntry(s: DraftSet) {
  // Weight and reps may be partially typed or empty.
  return s && typeof s.weight === 'string' && typeof s.reps === 'string'
    && Number.isInteger(s.feel) && s.feel >= 1 && s.feel <= 5
}

function isBlock(b: Block) {
  return b && isExercise(b.exercise) && Array.isArray(b.sets) && b.sets.length > 0 && b.sets.every(isEntry)
    && (b.closed === undefined || typeof b.closed === 'boolean')
    && (b.finished === undefined || typeof b.finished === 'boolean')
    && (!b.editing || (Number.isInteger(b.editing.index) && b.editing.index >= 0
      && b.editing.index < b.sets.length && isEntry(b.editing.value)))
}

export function restore(raw: string | null, now: number): WorkoutSession | null {
  if (!raw) return null
  try {
    const d: WorkoutSession = JSON.parse(raw)
    if (!d || typeof d.id !== 'string' || typeof d.type !== 'string' || typeof d.date !== 'string'
      || !['kg', 'lb'].includes(d.unit) || !Number.isSafeInteger(d.startedAt)
      || !Number.isInteger(d.restSeconds) || d.restSeconds < 1 || d.restSeconds > 3600
      || (d.restUntil !== null && !Number.isSafeInteger(d.restUntil))
      || !Array.isArray(d.exercises) || !d.exercises.every(isExercise)
      || !Array.isArray(d.blocks) || !d.blocks.every(isBlock)) return null
    return { ...d, restUntil: remainingSeconds(d.restUntil, now) ? d.restUntil : null }
  } catch {
    return null
  }
}

type Storage = {
  getItem(key: string): Promise<string | null>
  setItem(key: string, value: string): Promise<void>
  removeItem(key: string): Promise<void>
}

// Keep saves and removals in order even across provider remounts and rapid edits.
export function workoutStorage(storage: Storage) {
  let pending = Promise.resolve()
  function queue<T>(operation: () => Promise<T>) {
    const result = pending.then(operation)
    pending = result.then(() => {}, () => {})
    return result
  }
  const key = (userId: string) => 'sweatsmart.workout.v1.' + userId
  return {
    load: (userId: string) => queue(() => storage.getItem(key(userId))),
    write: (userId: string, draft: WorkoutSession | null) => queue(() =>
      draft ? storage.setItem(key(userId), JSON.stringify(draft)) : storage.removeItem(key(userId))),
  }
}
