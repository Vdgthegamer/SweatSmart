// Date-only keys are local calendar dates. Integer UTC days avoid DST shifts.
function dayNumber(date: string) {
  return Date.parse(date) / 86400000
}

export function weekNumber(date: string) {
  // Jan 1, 1970 was a Thursday, four days after Sunday.
  return Math.floor((dayNumber(date) + 4) / 7)
}

export function consistency(days: string[], today: string, goal: number) {
  const trained = new Set(days.filter(day => day <= today))
  const weeks = new Map<number, number>()
  let first = Infinity
  for (const day of trained) {
    const week = weekNumber(day)
    first = Math.min(first, week)
    weeks.set(week, (weeks.get(week) ?? 0) + 1)
  }

  const week = weekNumber(today)
  const count = weeks.get(week) ?? 0
  const daysLeft = 7 - new Date(today).getUTCDay() - Number(trained.has(today))
  // Keep the previous streak while this week's goal is still reachable.
  let streak = 0
  if (count + daysLeft >= goal) {
    let cursor = count >= goal ? week : week - 1
    while ((weeks.get(cursor) ?? 0) >= goal) {
      streak++
      cursor--
    }
  }

  function status(day: string) {
    if (trained.has(day)) return 'trained'
    const w = weekNumber(day)
    if (day >= today || w < first) return 'open'
    const sunday = w * 7 - 4
    let restDays = 0
    for (let n = sunday; n <= dayNumber(day); n++) {
      const key = new Date(n * 86400000).toISOString().slice(0, 10)
      if (!trained.has(key)) restDays++
    }
    return restDays <= 7 - goal ? 'rest' : 'missed'
  }
  return { count, streak, status }
}

// ISO date keys represent the user's calendar days, independent of DST.
export function trainingWeek(days: string[], today: string) {
  const sunday = weekNumber(today) * 7 - 4
  const trained = new Set(days)
  return Array.from({ length: 7 }, (_, index) => {
    const key = new Date((sunday + index) * 86400000).toISOString().slice(0, 10)
    return { key, trained: key <= today && trained.has(key) }
  })
}
