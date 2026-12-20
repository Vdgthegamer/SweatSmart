import Svg, { Circle, Defs, G, LinearGradient, Path, Stop } from 'react-native-svg'
import type { Badge } from '../lib/achievements'
import { badgeColors as paint } from '../lib/theme'

const frames = {
  workouts: 'M60 12 L100 25 L97 56 Q94 80 60 99 Q26 80 23 56 L20 25 Z',
  sets: 'M60 10 L99 32 V76 L60 98 L21 76 V32 Z',
  exercises: 'M60 12 A42 42 0 1 1 60 96 A42 42 0 1 1 60 12 Z',
  weeks: 'M60 8 L103 54 L60 101 L17 54 Z',
}

const symbols = {
  giant: 'M40 41L48 31H72L80 41L76 67L65 74H55L44 67Z M45 45L56 48V54H48Z M75 45L64 48V54H72Z M54 68V60H66V68H62V61H58V68Z',
  phoenix: 'M60 74L52 61L35 54L47 53L33 35L54 46L58 34L71 38L63 42L66 48L87 35L73 53L85 54L68 61Z',
  records: 'M38 39L51 51L60 32L69 51L82 39L77 64H43Z M43 68H77V73H43Z M60 50L55 56L60 62L65 56Z',
  sun: 'M36 60H84M43 56A17 17 0 0 1 77 56Z M60 27V35M39 35L45 41M81 35L75 41M44 66H76M51 72H69',
  owl: 'M40 33L51 40H69L80 33L78 61Q60 84 42 61Z M46 49A6 6 0 1 0 58 49A6 6 0 1 0 46 49M62 49A6 6 0 1 0 74 49A6 6 0 1 0 62 49M57 59L60 65L63 59Z',
  legs: 'M41 32H65L62 54L78 61L81 69H43L46 56Z M45 40H62M46 47H61M46 54H61M43 64H78',
  explorer: 'M60 28L66 46L84 52L66 58L60 76L54 58L36 52L54 46Z M60 41V52H71L60 63V52H49Z',
  goals: 'M77 53A18 18 0 1 1 60 35L57 43A10 10 0 1 0 69 55Z M57 51L72 36V29L82 25L80 35L86 37L77 43H73L61 56Z',
  schedule: 'M41 37H79V69H41Z M41 46H79M49 31V41M71 31V41M49 55L57 63L71 50',
  months: 'M35 45L47 32H73L85 45L60 74Z M35 45H85M47 32L52 45L60 74L68 45L73 32M52 45L60 32L68 45',
  comeback: 'M46 44A18 18 0 1 1 44 61L52 57A10 10 0 1 0 53 48L59 54H37V34Z',
  newYear: 'M60 27L65 46L83 37L71 53L83 66L65 60L60 77L55 60L37 66L49 53L37 37L55 46Z',
  birthday: 'M39 49H81V70H39Z M39 57Q46 64 53 57Q60 64 67 57Q74 64 81 57M56 46V38H64V46Z M60 36Q51 33 60 24Q69 33 60 36Z',
  perfect: 'M60 29L81 38Q80 65 60 75Q40 65 39 38Z M46 51L56 61L74 43L70 39L56 53L50 47Z',
  odds: 'M37 72L50 44L56 53L66 30L85 72Z M57 51L66 43L75 51',
  collector: 'M37 39L60 29L83 39L60 49Z M37 48L60 58L83 48V56L60 66L37 56Z M37 61L60 71L83 61V67L60 77L37 67Z',
}

function Emblem({ metric }: Pick<Badge, 'metric'>) {
  switch (metric) {
    case 'workouts':
      return <Path d="M61 28 L40 56 H55 L49 78 L81 43 H64 L73 28 Z" />
    case 'sets':
      return (
        <G transform="rotate(-28 60 52)">
          <Path d="M33 48 H87 V56 H33 Z M39 40 H45 V64 H39 Z M75 40 H81 V64 H75 Z" />
          <Path d="M46 36 H53 V68 H46 Z M67 36 H74 V68 H67 Z" />
        </G>
      )
    case 'exercises':
      return (
        <G>
          <Circle cx={60} cy={52} r={18} fill="none" stroke={paint.shine} strokeWidth={2} />
          <Path d="M77 29 L67 57 L43 75 L53 47 Z" />
          <Circle cx={60} cy={52} r={4} fill={paint.ink} />
        </G>
      )
    case 'weeks':
      return <Path d="M58 28 Q74 40 69 51 Q74 49 75 44 C87 70 65 75 60 73 Q72 66 60 53 Q60 60 55 63 Q52 68 58 73 C41 71 37 54 50 44 Q49 51 53 52 Q62 43 58 28 Z" />
    default:
      return <Path d={symbols[metric]} fillRule="evenodd" strokeWidth={2.5} strokeLinecap="round" />
  }
}

type BadgeProps = Pick<Badge, 'metric' | 'tier' | 'earned'> & {
  layer?: 'all' | 'face' | 'wings' | 'crown'
  size?: number
}

export function AchievementBadge({ metric, tier, earned, layer = 'all', size = 84 }: BadgeProps) {
  const face = layer === 'face' || layer === 'all'
  const [light, mid, shadow] = paint.metals[tier]
  const frame = frames[metric as keyof typeof frames] ?? frames.sets
  const [bright, deep] = paint.enamel[metric as keyof typeof paint.enamel] ?? paint.enamel.secret
  const ornate = tier !== 'Bronze' && tier !== 'Silver'
  const id = metric + tier + layer
  const metal = `url(#${id}Metal)`
  const stars = ornate ? [44, 60, 76] : tier === 'Silver' ? [52, 68] : [60]
  return (
    <Svg width={size} height={size * 114 / 120} viewBox="0 0 120 114">
      <Defs>
        <LinearGradient id={id + 'Metal'} x1="0%" y1="0%" x2="35%" y2="100%">
          <Stop offset="0%" stopColor={mid} />
          <Stop offset="32%" stopColor={light} />
          <Stop offset="55%" stopColor={mid} />
          <Stop offset="82%" stopColor={shadow} />
          <Stop offset="100%" stopColor={mid} />
        </LinearGradient>
        <LinearGradient id={id + 'Face'} x1="0%" y1="0%" x2="60%" y2="100%">
          <Stop offset="0%" stopColor={bright} />
          <Stop offset="100%" stopColor={deep} />
        </LinearGradient>
      </Defs>
      <G opacity={earned ? 1 : 0.72} stroke={paint.ink} strokeWidth={3} strokeLinejoin="round">
        {(layer === 'all' || layer === 'wings') && tier !== 'Bronze' && [false, true].map(right => (
          <G key={String(right)} transform={right ? 'translate(120 0) scale(-1 1)' : undefined}>
            <Path fill={metal} d="M37 38 L3 25 L10 45 L27 53 L10 50 L18 65 L37 73 Z" />
            {ornate && <Path fill={metal} d="M43 32 L10 9 L15 29 L40 41 Z" />}
          </G>
        ))}
        {face && (
          <G>
            <Path d={frame} fill={metal} />
            <Path d={frame} transform="translate(60 54) scale(0.82) translate(-60 -54)"
              fill={`url(#${id}Face)`} strokeWidth={2.5} />
          </G>
        )}
        {(layer === 'all' || layer === 'crown') && ornate && <Path d="M43 5 L53 12 L60 2 L67 12 L77 5 L73 21 H47 Z" fill={metal} />}
        {face && (
          <G>
            {(tier === 'Diamond' || tier === 'Legendary') && [28,92].map(x => (
              <Path key={x} transform={`translate(${x} 54)`} d="M0 -13L6 0L0 13L-6 0Z" fill={light} strokeWidth={1.5} />
            ))}
            <G fill={paint.shine} strokeWidth={2.4}>
              <Emblem metric={metric} />
            </G>
            <Path d="M29 81 H91 L85 91 L91 101 H29 L35 91 Z" fill={metal} />
            {stars.map(x => (
              <Path key={x} transform={`translate(${x} 91)`} fill={paint.ink} strokeWidth={1}
                d="M0 -7 L2 -2 L7 -2 L3 1 L4 6 L0 3 L-4 6 L-3 1 L-7 -2 L-2 -2 Z" />
            ))}
          </G>
        )}
      </G>
    </Svg>
  )
}
