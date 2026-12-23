import type { Activity } from './activities'
import type { PersonalBest } from './highlights'
import type { timeline } from './history'
import { muscleName, muscles } from './training.ts'
import type { Unit } from './weight'
import type { Draft } from './workout'

export const templates = ['Muscle map', 'Gym receipt', 'Personal record', 'Minimal', 'Glass', 'Photo map'] as const
export type Template = typeof templates[number]
export const formats = { Story: 960, Post: 675, Square: 540 }
export type Format = keyof typeof formats
export const isPhoto = (style: Template) => style === 'Minimal' || style === 'Glass' || style === 'Photo map'
export type RecordLine = Pick<PersonalBest, 'name' | 'value' | 'previous' | 'suffix'> & { metric: string }
type ExerciseLine = {
  name: string
  sets: { reps: string | number }[]
  primary_muscle: string
  secondary_muscles?: string[]
}

// Only pass public workout details to the renderer. Never include notes, account IDs or effort.
function describe(date: string, type: string, exercises: ExerciseLine[], activities: Activity[] = [], records: RecordLine[]) {
  const trained = new Map<string, number>()
  const rows = exercises.map(e => {
    const names = [e.primary_muscle, ...(e.secondary_muscles ?? [])].map(muscleName)
    for (const group of new Set(names)) {
      if (muscles.some(m => m === group)) trained.set(group, (trained.get(group) ?? 0) + e.sets.length)
    }
    const reps = e.sets.map(set => Number(set.reps))
    return { name: e.name, sets: reps.length, reps: reps.reduce((n, r) => n + r, 0) }
  })
  const minutes = activities.reduce((n,a) => n + a.minutes, 0)
  const distance = activities.reduce((n,a) => n + (a.km ?? 0), 0)
  const sets = rows.reduce((n,r) => n + r.sets, 0)
  const reps = rows.reduce((n,r) => n + r.reps, 0)
  const stats = sets
    ? [{ label:'Exercises', value:rows.length }, { label:'Sets', value:sets }, { label:'Reps', value:reps }]
    : [{ label:'Activities', value:activities.length }, { label:'Minutes', value:minutes }]
  if (minutes && sets) stats.push({ label:'Minutes', value:minutes })
  if (distance && !sets) stats.push({ label:'km', value:Number(distance.toFixed(3)) })
  const groups = [...trained.keys()].sort((a,b) => trained.get(b)! - trained.get(a)!)
  const title = !sets && activities.length === 1 ? activities[0].name
    : type === 'Other' ? 'Workout' : ['Push','Pull','Legs','Upper','Lower'].includes(type) ? type + ' Day' : type
  const lines = [
    ...rows.map(r => ({ name:r.name, sets:String(r.sets), total:String(r.reps) })),
    ...activities.map(a => ({ name:a.name, sets:'–', total:a.minutes + ' min' })),
  ]
  return { date, title, groups, lines, stats, sets, reps, minutes, records }
}
export type CardData = ReturnType<typeof describe> & { endDate?:string }

export function savedCard(draft: Draft, records: RecordLine[]) {
  return describe(draft.date, draft.type, draft.blocks.map(b => ({ ...b.exercise, sets:b.sets })), draft.activities, records)
}

export function historyCard(w: ReturnType<typeof timeline>[number], unit: Unit):CardData {
  const records = w.blocks.flatMap(b => b.wins.map(p => ({
    name:b.name, metric:p.label === 'Est. 1RM' ? 'Estimated 1RM' : p.label,
    value:p.value, previous:p.previous, suffix:p.label === 'Reps' ? 'reps' : unit,
  })))
  return describe(w.performed_on, w.day_type, w.blocks.map(b => ({ ...b.sets[0].exercises, sets:b.sets })), w.activities, records)
}

export function availableCards(data: CardData) {
  return templates.filter(style => {
    if (style === 'Personal record') return data.records.length > 0
    if (style === 'Muscle map' || style === 'Photo map') return data.groups.length > 0
    return true
  })
}

export function delta(record: RecordLine) {
  return '+' + Number((record.value - record.previous).toFixed(2)) + ' ' + record.suffix
}

export type Position = { x:number; y:number; zoom:number }
export const center: Position = { x:0, y:0, zoom:1 }
export const clamp = (v:number, limit:number) => Math.min(limit, Math.max(-limit,v))

// All coordinates are in the same 540-wide design space, independent of display density.
export function photoFrame(photo: { width:number; height:number }, height:number, position: Position) {
  const scale = Math.max(540 / photo.width, height / photo.height) * Math.max(1,position.zoom)
  const w = photo.width * scale
  const h = photo.height * scale
  const x = clamp(position.x, (w-540)/2)
  const y = clamp(position.y, (h-height)/2)
  return { width:w, height:h, left:(540-w)/2+x, top:(height-h)/2+y }
}

export function pageSize(format: Format) {
  return { Story:8, Post:6, Square:5 }[format]
}

export function overlayFrame(style: Template, h: number, position: Position) {
  const glass = style === 'Glass'
  const map = style === 'Photo map'
  const height = map ? h*.751 : glass ? 194 : 188
  const y = map ? h*.15 : h*.9 - height
  const zoom = Math.max(.55, Math.min(position.zoom, 1.07))
  const left = clamp(position.x, 270-242*zoom)
  const top = Math.min(h-height*zoom-12, Math.max(12, y + position.y + (1-zoom)*height/2))
  return { left, top, height, zoom, offsetY:top-y-(1-zoom)*height/2 }
}
