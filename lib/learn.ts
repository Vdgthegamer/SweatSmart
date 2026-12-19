import type { Exercise } from './workout'
import { muscleName } from './training.ts'

export type LibraryExercise = Exercise & { secondary_muscles: string[]; media_url: string | null }

function normalize(value: string) {
  return value.toLowerCase().replace(/[-_\s]+/g, '')
}

export function matchesSearch(exercise: LibraryExercise, query: string, movement: string) {
  if (movement !== 'All' && movement.toLowerCase() !== exercise.movement_type) return false
  const muscles = [exercise.primary_muscle, ...exercise.secondary_muscles]
  const fields = [exercise.name, exercise.equipment ?? '', exercise.movement_type, ...muscles,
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
  const query = [exercise.equipment, exercise.name, 'exercise proper form'].filter(Boolean).join(' ')
  return { url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(query), label: 'Find demos on YouTube' }
}
