import { weekNumber } from './consistency.ts'
import { dayKey } from './dates.ts'
import { timeline } from './history.ts'
import type { Training } from './useTraining'
import { displayWeight } from './weight.ts'

export const defaults = {
  rest:false, workout:false, goal:false, summary:false,
  days:[1,3,5], evening:5, workoutTime:1080, goalTime:1140, summaryTime:600,
}
export type Preferences = typeof defaults
export const weekdays = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
export type Reminder = { id:string; title:string; body:string; date:Date }

export function preferences(raw: Partial<Preferences>): Preferences {
  const p = { ...defaults,...raw }
  const valid = (v:number, max:number) => Number.isInteger(v) && v >= 0 && v < max
  if (![p.goal,p.rest,p.workout,p.summary].every(v=>typeof v === 'boolean') ||
    ![p.workoutTime,p.goalTime,p.summaryTime].every(v=>valid(v,1440)) ||
    !valid(p.evening,7) || !Array.isArray(p.days) || !p.days.length ||
    !p.days.every(v=>valid(v,7))) throw new Error('Invalid preferences')
  return p
}

export function workoutDays(p:Preferences) {
  return p.workout ? [...new Set(p.days)].map(day => ({
    weekday:day+1, hour:Math.floor(p.workoutTime/60), minute:p.workoutTime%60,
  })) : []
}

// Conditional alerts must be dated snapshots, never repeating stale totals.
// Rebuild on foreground and mutations. Eight weeks leaves ample room under iOS's 64-alert limit.
export function weekly(p:Preferences, data:Training, now:Date) {
  const weeks = new Map<number,{ days:Set<string>; workouts:number; kg:number; records:number }>()
  for (const w of timeline(data.workouts,data.lifts,data.unit)) {
    const key = weekNumber(w.performed_on)
    const totals = weeks.get(key) ?? { days:new Set<string>(), workouts:0, kg:0, records:0 }
    totals.days.add(w.performed_on)
    totals.workouts++
    totals.kg += w.sets.reduce((sum,s)=>sum+s.reps*s.weight_kg,0)
    totals.records += w.blocks.reduce((sum,b)=>sum+b.wins.length,0)
    weeks.set(key,totals)
  }
  const reminders:Reminder[] = []
  for (let i=0; i<=8; i++) {
    const at = (day:number,time:number) => new Date(now.getFullYear(),now.getMonth(),
      now.getDate()-now.getDay()+day+7*i,Math.floor(time/60),time%60)
    const key = weekNumber(dayKey(now))+i
    const days = weeks.get(key)?.days.size ?? 0
    const nudge = at(p.evening,p.goalTime)
    if (p.goal && data.goal && days < data.goal && nudge > now) {
      reminders.push({ id:'goal-'+key, date:nudge, title:'Weekly training goal',
        body:days + ' of ' + data.goal + ' days logged. Make time for your next session.' })
    }
    const summary = at(0,p.summaryTime)
    const prev = weeks.get(key-1)
    if (p.summary && summary > now) {
      reminders.push({ id:'summary-'+key, date:summary, title:'Your week in SweatSmart',
        body:(prev?.workouts ?? 0)+' workouts · '+displayWeight(prev?.kg ?? 0,data.unit)+' '+data.unit+
          ' volume · '+(prev?.records ?? 0)+' PRs' })
    }
  }
  return reminders
}
