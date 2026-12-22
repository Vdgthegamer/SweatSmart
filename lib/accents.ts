// Dark and light variants keep labels legible on their respective surfaces.
export const accents = {
  Classic: ['#047857','#34D399','#06372F'],
  Ocean: ['#1755B0','#82B9FF','#102D57'],
  Royal: ['#7132B5','#CFACFF','#351957'],
  Inferno: ['#AC4000','#FFAD69','#50250E'],
  Crimson: ['#B21435','#FF899F','#4C1225'],
  Sakura: ['#AD1667','#FF9DD5','#501B3F'],
  Arctic: ['#006E82','#60DFEF','#073847'],
  Monochrome: ['#191919','#FFFFFF','#222222'],
} as const

export type Accent = keyof typeof accents
export const accentNames = Object.keys(accents) as Accent[]
export function isAccent(value: unknown): value is Accent {
  return typeof value === 'string' && Object.hasOwn(accents, value)
}
export function accentColor(name: Accent, dark: boolean) {
  return accents[name][dark ? 1 : 0]
}
