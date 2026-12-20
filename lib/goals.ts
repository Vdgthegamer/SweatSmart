export const kinds = { exercise_weight: 'Weight', exercise_1rm: 'Est. 1RM', bodyweight: 'Bodyweight' }
export type Goal = {
  id: string; type: keyof typeof kinds; exercise_id: string | null; exercises: { name: string } | null
  target_kg: number; start_kg: number; current_kg: number | null; completed_at: string | null; target_date: string | null
}
export function goalProgress(g: Goal) {
  if (g.current_kg === null) return 0
  const distance = g.target_kg - g.start_kg
  if (!distance) return g.current_kg >= g.target_kg ? 100 : 0
  return Math.min(100, Math.max(0, Math.floor(100 * (g.current_kg - g.start_kg) / distance)))
}
export function goalName(g: Goal) {
  return (g.exercises ? g.exercises.name + ' · ' : '') + kinds[g.type]
}
