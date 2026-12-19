import Svg, { Circle, Defs, G, LinearGradient, Path, Stop } from 'react-native-svg'
import type { Badge } from '../lib/achievements'
import { badgeColors as paint } from '../lib/theme'

const frames = {
  workouts: 'M60 12 L100 25 L97 56 Q94 80 60 99 Q26 80 23 56 L20 25 Z',
  sets: 'M60 10 L99 32 V76 L60 98 L21 76 V32 Z',
  exercises: 'M60 12 A42 42 0 1 1 60 96 A42 42 0 1 1 60 12 Z',
  weeks: 'M60 8 L103 54 L60 101 L17 54 Z',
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
  }
}

type BadgeProps = Pick<Badge, 'metric' | 'tier' | 'earned'> & {
  layer?: 'all' | 'face' | 'wings' | 'crown'
  size?: number
}

export function AchievementBadge({ metric, tier, earned, layer = 'all', size = 84 }: BadgeProps) {
  const face = layer === 'face' || layer === 'all'
  const [light, mid, shadow] = paint.metals[tier]
  const [bright, deep] = paint.enamel[metric]
  const id = metric + tier + layer
  const metal = `url(#${id}Metal)`
  const stars = tier === 'Gold' ? [44, 60, 76] : tier === 'Silver' ? [52, 68] : [60]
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
            {tier === 'Gold' && <Path fill={metal} d="M43 32 L10 9 L15 29 L40 41 Z" />}
          </G>
        ))}
        {face && (
          <G>
            <Path d={frames[metric]} fill={metal} />
            <Path d={frames[metric]} transform="translate(60 54) scale(0.82) translate(-60 -54)"
              fill={`url(#${id}Face)`} strokeWidth={2.5} />
          </G>
        )}
        {(layer === 'all' || layer === 'crown') && tier === 'Gold' && <Path d="M43 5 L53 12 L60 2 L67 12 L77 5 L73 21 H47 Z" fill={metal} />}
        {face && (
          <G>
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
