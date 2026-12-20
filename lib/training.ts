export type Lift = {
  exercise_id: string
  weight_kg: number
  reps: number
  workouts: { performed_on: string }
  exercises: { movement_type?: string; name: string; primary_muscle: string; secondary_muscles: string[] }
}

export const aliases = {
  Chest: ['pectorals', 'pecs', 'upper chest', 'middle chest', 'lower chest', 'pectoralis major'],
  Shoulders: ['delts', 'deltoids', 'front delts', 'side delts', 'rear delts', 'anterior deltoid', 'posterior deltoid'],
  Biceps: ['biceps brachii', 'bicep', 'brachialis'],
  Triceps: ['triceps brachii', 'tricep'],
  Forearms: ['forearm', 'brachioradialis', 'wrist flexors', 'wrist extensors', 'finger flexors'],
  Abs: ['core', 'abdominals', 'rectus abdominis'],
  Obliques: ['obliques', 'external obliques'],
  Traps: ['trapezius', 'upper traps'],
  'Upper back': ['upper back', 'middle back', 'mid back', 'rhomboids'],
  Lats: ['latissimus dorsi', 'back'],
  'Lower back': ['spinal erectors', 'erector spinae'],
  Glutes: ['gluteus maximus', 'gluteus medius', 'gluteals', 'glute'],
  Quads: ['quadriceps', 'quadriceps femoris'],
  Hamstrings: ['hamstring'],
  Adductors: ['inner thighs', 'hip adductors'],
  Abductors: ['outer thighs', 'hip abductors'],
  Calves: ['gastrocnemius', 'soleus', 'calf'],
  Shins: ['tibialis anterior'],
  Neck: ['sternocleidomastoid'],
  'Hip flexors': ['iliopsoas'],
  Serratus: ['serratus anterior'],
}
export type Muscle = keyof typeof aliases
export const muscles = Object.keys(aliases) as Muscle[]
const lookup = new Map<string, Muscle>()
for (const muscle of muscles) {
  for (const label of [muscle, ...aliases[muscle]]) lookup.set(label.toLowerCase(), muscle)
}

export function muscleName(label: string) {
  const key = label.toLowerCase().trim().replace(/[-_\s]+/g, ' ')
  return lookup.get(key) ?? key
}

export function distribution(lifts: Lift[], start: string, end: string) {
  const counts = new Map<string, number>()
  let sets = 0
  for (const { workouts, exercises } of lifts) {
    if (workouts.performed_on < start || workouts.performed_on > end) continue
    sets++
    const groups = [exercises.primary_muscle, ...exercises.secondary_muscles].map(muscleName)
    for (const group of new Set(groups)) counts.set(group, (counts.get(group) ?? 0) + 1)
  }
  const peak = Math.max(0, ...muscles.map(m => counts.get(m) ?? 0))
  return { counts, peak, sets }
}

export function estimatedMax(weight: number, reps: number) {
  return reps === 1 ? weight : weight * (1 + reps / 30)
}

export type ExerciseRecord = {
  id: string
  name: string
  muscle: string
  weight: number
  reps: number
  max: number
}

export function records(lifts: Lift[]) {
  const best = new Map<string, ExerciseRecord>()
  for (const { exercise_id, exercises, reps, weight_kg } of lifts) {
    const old = best.get(exercise_id)
    const estimate = estimatedMax(weight_kg, reps)
    best.set(exercise_id, {
      id: exercise_id, name: exercises.name, muscle: muscleName(exercises.primary_muscle),
      weight: Math.max(old?.weight ?? 0, weight_kg),
      reps: Math.max(old?.reps ?? 0, reps),
      max: Math.max(old?.max ?? 0, estimate),
    })
  }
  return [...best.values()].sort((a, b) => a.name.localeCompare(b.name))
}


export function recordGroups(rows: ExerciseRecord[], selected: string, search: string) {
  const groups = new Map<string, ExerciseRecord[]>()
  const query = search.trim().toLowerCase()
  const alias = muscleName(query)
  for (const row of rows) {
    if (selected !== 'All' && row.muscle !== selected) continue
    if (query && !row.name.toLowerCase().includes(query) &&
      !row.muscle.toLowerCase().includes(query) && row.muscle !== alias) continue
    const group = groups.get(row.muscle) ?? []
    group.push(row)
    groups.set(row.muscle, group)
  }
  return [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([title, data]) => ({ title, data }))
}
