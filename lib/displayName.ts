export const nameLimit = 40

export function cleanName(name?: string | null) {
  return name?.trim().replace(/\s+/g, ' ') || null
}

export function homeGreeting(hour: number, displayName?: string | null) {
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const name = cleanName(displayName)
  return name ? `${greeting}, ${name}!` : greeting + '!'
}
