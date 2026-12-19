export type Unit = 'kg' | 'lb'
export type Entry = { text: string; unit: Unit }
export const kgPerPound = 0.45359237

export function parseKg({ text, unit }: Entry): number | null {
  const value = text.trim().replace(',', '.')
  if (!/^\d+(\.\d*)?$/.test(value)) return null
  const kg = Number(value) * (unit === 'kg' ? 1 : kgPerPound)
  return kg >= 20 && kg <= 300 ? kg : null
}

export function displayWeight(kg: number | null, unit: Unit) {
  if (kg === null) return ''
  const value = unit === 'kg' ? kg : kg / kgPerPound
  return String(Number(value.toFixed(2)))
}

// Only explicit edits belong in the update. Display rounding never feeds storage.
export function weightUpdate(entry: Entry | null) {
  if (!entry) return {}
  const kg = parseKg(entry)
  return kg === null ? null : { bodyweight_kg: kg }
}

// Lifting loads allow zero (no added weight) and have no bodyweight bounds.
export function parseLoad({ text, unit }: Entry) {
  const value = text.trim().replace(',', '.')
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) return null
  const kg = Number(value) * (unit === 'kg' ? 1 : kgPerPound)
  return Number.isFinite(kg) ? kg : null
}
