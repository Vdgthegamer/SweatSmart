import type { Exercise } from './workout'
import { muscleName } from './training.ts'

export type LibraryExercise = Exercise & { owner_id?:string | null; secondary_muscles: string[]; media_url: string | null }

function normalize(value: string) {
  return value.toLowerCase().replace(/[-_’'\s]+/g, '')
}

export function equipmentGroup(value: string | null) {
  const label = value?.trim()
  if (!label) return 'Other'
  return /^dumbbells?$/i.test(label) ? 'Dumbbells' : label
}

// Match familiar variant names without renaming entries in existing workout histories.
const variants = new Map([
  ['Leg curl', 'lying prone'], ['Calf raise', 'standing'], ['Triceps pushdown', 'straight bar'],
  ['Deadlift', 'conventional'], ['Dip', 'upright triceps dips'], ['Chest fly', 'mid height'],
  ['Lat pulldown', 'shoulder width overhand'], ['Overhead press', 'standing military press'],
])

export function matchesSearch(exercise: Exercise, query: string, movement: string,
  equipment = 'All', muscle = 'All') {
  if (movement !== 'All' && movement.toLowerCase() !== exercise.movement_type) return false
  if (equipment !== 'All' && equipmentGroup(exercise.equipment) !== equipment) return false
  if (muscle !== 'All' && muscleName(exercise.primary_muscle) !== muscle) return false
  if (!query.trim()) return true
  const muscles = [exercise.primary_muscle, ...(exercise.secondary_muscles ?? [])]
  const fields = [exercise.name, variants.get(exercise.name) ?? '', equipmentGroup(exercise.equipment), exercise.movement_type, ...muscles,
    ...muscles.map(muscleName)].map(normalize)
  return query.trim().split(/\s+/).every(word => {
    const term = normalize(word)
    return fields.some(field => field.includes(term)) || muscles.some(m => muscleName(m) === muscleName(word))
  })
}

export function demoLink(exercise: LibraryExercise) {
  const url = exercise.media_url?.trim()
  if (url && /^https:\/\//i.test(url)) {
    return { url, label: 'Open demonstration' }
  }
  const equipment = exercise.equipment?.replace(/^Dumbbells$/, 'Dumbbell')
  const prefix = equipment && !normalize(exercise.name).includes(normalize(equipment)) ? equipment : ''
  const query = [prefix, exercise.name, 'exercise proper form'].filter(Boolean).join(' ')
  return { url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(query), label: 'Find demos on YouTube' }
}

export function customName(input:string, library:Exercise[]) {
  const name = input.trim().replace(/\s+/g,' ')
  if (!name || name.length>80) return { error:'Use a name between 1 and 80 characters.' }
  if (library.some(e=>normalize(e.name)===normalize(name))) return { error:'This exercise is already in your library.' }
  return { name }
}
