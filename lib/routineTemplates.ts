import { cleanName } from './displayName.ts'
import { matchesDay, splitDays, type Exercise } from './workout.ts'
import type { Routine, Target } from './routines'

// Exercise IDs are generated separately in each database. Resolve the catalog
// names against the user's library before offering a routine.
type Template = {
  day: string
  name?: string
  cue: string
  lifts: [name: string, sets: number, min: number, max: number][]
}

const templates: Template[] = [
  {
    day: 'Full Body', name: 'Full Body · Gym',
    cue: 'Start with a comfortable squat and save some energy for the rows.',
    lifts: [
      ['Back squat', 3, 6, 8], ['Bench press', 3, 8, 10], ['Seated row', 3, 8, 12],
      ['Leg curl', 2, 10, 15], ['Crunch', 2, 12, 15],
    ],
  },
  {
    day: 'Full Body', name: 'Full Body · Dumbbells',
    cue: 'Keep the reps smooth. It’s fine to switch to lighter dumbbells between moves.',
    lifts: [
      ['Goblet squat', 3, 8, 12], ['Dumbbell floor press', 3, 8, 12],
      ['Single-arm dumbbell row', 3, 8, 12], ['Dumbbell Romanian deadlift', 3, 8, 12],
    ],
  },
  {
    day: 'Full Body', name: 'Full Body · Bodyweight',
    cue: 'No equipment today. Take each rep slowly and make it count.',
    lifts: [
      ['Bodyweight squat', 3, 10, 15], ['Push-up', 3, 6, 12],
      ['Bodyweight glute bridge', 3, 10, 15], ['Dead bug', 2, 8, 12],
    ],
  },
  {
    day: 'Push', cue: 'Start with steady presses and keep your shoulders relaxed on the raises.',
    lifts: [
      ['Bench press', 3, 6, 10], ['Overhead press', 3, 8, 10],
      ['Lateral raise', 2, 12, 15], ['Triceps pushdown', 3, 10, 12],
    ],
  },
  {
    day: 'Pull', cue: 'Lead with your elbows and pause briefly at the end of each row.',
    lifts: [
      ['Lat pulldown', 3, 8, 12], ['Seated row', 3, 8, 12],
      ['Face pull', 2, 12, 15], ['Hammer curl', 3, 10, 12],
    ],
  },
  {
    day: 'Legs', cue: 'Find a steady rhythm on squats before moving on to hip hinges.',
    lifts: [
      ['Back squat', 3, 6, 10], ['Romanian deadlift', 3, 8, 10],
      ['Leg extension', 2, 10, 15], ['Leg curl', 2, 10, 15], ['Calf raise', 3, 12, 15],
    ],
  },
  {
    day: 'Upper', cue: 'Alternate presses and pulls. Give yourself time to reset between sets.',
    lifts: [
      ['Dumbbell bench press', 3, 8, 12], ['Seated row', 3, 8, 12], ['Overhead press', 2, 8, 10],
      ['Lat pulldown', 2, 8, 12], ['Biceps curl', 2, 10, 12], ['Triceps pushdown', 2, 10, 12],
    ],
  },
  {
    day: 'Lower', cue: 'Keep a steady pace on the leg press and pause at the top of each hip thrust.',
    lifts: [
      ['Leg press', 3, 8, 12], ['Hip thrust', 3, 8, 12], ['Walking lunge', 2, 8, 10],
      ['Leg curl', 3, 10, 12], ['Calf raise', 2, 12, 15],
    ],
  },
  {
    day: 'Chest', cue: 'Control the lowering phase on each press, right through the last rep.',
    lifts: [['Bench press', 3, 6, 10], ['Incline dumbbell press', 3, 8, 12], ['Chest fly', 3, 12, 15]],
  },
  {
    day: 'Back', cue: 'Keep the rows smooth and let your back do the work.',
    lifts: [['Lat pulldown', 3, 8, 12], ['Bent-over row', 3, 8, 10], ['Seated row', 3, 10, 12]],
  },
  {
    day: 'Shoulders', cue: 'Start with presses, then slow things down for the side and rear delts.',
    lifts: [['Overhead press', 3, 8, 10], ['Lateral raise', 3, 12, 15], ['Face pull', 3, 12, 15]],
  },
  {
    day: 'Arms', cue: 'Keep your elbows steady and take your time lowering each curl.',
    lifts: [
      ['Biceps curl', 3, 8, 12], ['Triceps pushdown', 3, 10, 12],
      ['Hammer curl', 2, 10, 12], ['Overhead rope cable extension', 2, 10, 12],
    ],
  },
  {
    day: 'Core', cue: 'Breathe through each rep and keep the movements controlled.',
    lifts: [['Dead bug', 2, 8, 12], ['Reverse crunch', 3, 10, 15], ['Russian twist', 2, 10, 15]],
  },
]

export type SuggestedRoutine = Routine & { day: string; cue: string; sets: number }

export function suggestedRoutines(split: string | null, exercises: Exercise[]): SuggestedRoutine[] {
  const days = splitDays(split)
  const library = new Map(exercises.map(e => [e.name.trim().toLowerCase(), e]))
  const result: SuggestedRoutine[] = []
  for (const { day, name, cue, lifts } of templates) {
    if (!days.includes(day)) continue
    const items: Target[] = []
    let total = 0
    for (const [lift, sets, min, max] of lifts) {
      const exercise = library.get(lift.toLowerCase())
      if (!exercise || !matchesDay(exercise, day)) break
      items.push({ exercise_id: exercise.id, target_sets: sets, target_reps_min: min, target_reps_max: max })
      total += sets
    }
    // Never launch a partial routine if the library is missing a movement.
    if (items.length === lifts.length) result.push({ day, name: name ?? day, cue, items, sets: total })
  }
  return result
}

export function routineIntro(routine: SuggestedRoutine, displayName: string | null) {
  const name = cleanName(displayName)
  return (name ? `Let’s go, ${name}! ` : 'Let’s go! ') + routine.cue
}

export function copyTemplate(template: SuggestedRoutine): Routine {
  return { name: 'My ' + template.name, items: template.items.map(item => ({ ...item })) }
}
