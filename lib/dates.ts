export const ranges = ['Week', 'Month', '3 months', '6 months', 'Year', 'Custom'] as const
export type Range = typeof ranges[number]

// Calendar dates stay local on the phone. UTC day numbers avoid DST gaps in the chart.
export function dayKey(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(n => String(n).padStart(2, '0')).join('-')
}

export function localDate(key: string) {
  return new Date(key + 'T12:00:00')
}

export function startOfRange(end: string, range: Exclude<Range, 'Custom'>) {
  const date = localDate(end)
  if (range === 'Week') date.setDate(date.getDate() - 6)
  else {
    const months = { Month: 1, '3 months': 3, '6 months': 6, Year: 12 }
    const day = date.getDate()
    date.setMonth(date.getMonth() - months[range], 1)
    const last = new Date(date.getFullYear(), date.getMonth() + 1, 0)
    date.setDate(Math.min(day, last.getDate()))
  }
  return dayKey(date)
}

export type Measurement = { measured_on: string; weight_kg: number }

export function chartPoints(rows: Measurement[], start: string, end: string) {
  const duration = Date.parse(end) - Date.parse(start)
  return rows.filter(row => row.measured_on >= start && row.measured_on <= end)
    .map(row => ({
      ...row,
      fraction: duration ? (Date.parse(row.measured_on) - Date.parse(start)) / duration : 0.5,
    }))
}
