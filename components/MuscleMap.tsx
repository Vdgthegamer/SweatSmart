import { Text, View } from 'react-native'
import Svg, { G, Path } from 'react-native-svg'
import { heat, useTheme } from '../lib/theme'
import type { Muscle } from '../lib/training'

// One side of each view, reflected around the midline at x = 60.
type Region = [Muscle, string]
const common: Region[] = [
  ['Neck', 'M54 24 L54 33 48 38 60 43 60 28Z'],
  ['Shoulders', 'M39 40 Q21 40 24 64 L36 58 Q36 47 43 43Z'],
  ['Forearms', 'M18 86 Q13 89 11 102 L6 119 13 121 25 98 26 89Z'],
  ['Abductors', 'M40 116 Q32 130 34 148 L42 135Z'],
]
const front: Region[] = [
  ['Traps', 'M53 33 L37 40 49 42Z'],
  ['Chest', 'M59 45 Q48 41 42 44 L34 61 Q48 72 59 65Z'],
  ['Biceps', 'M24 64 L34 59 Q35 81 25 90 L18 86Z'],
  ['Serratus', 'M36 63 L49 69 48 84 40 78Z'],
  ['Obliques', 'M39 79 L49 85 51 113 40 106Z'],
  ['Abs', 'M50 69 L59 67 59 79 50 79Z M50 80 H59 V91 H50Z M50 92 H59 V103 H51Z M51 104 H59 V126 L52 117Z'],
  ['Hip flexors', 'M40 107 L51 115 58 130 43 120Z'],
  ['Adductors', 'M44 122 L60 133 57 163Z'],
  ['Quads', 'M42 121 Q46 130 57 165 L54 181 40 179 Q28 149 42 121Z'],
  ['Calves', 'M53 189 Q62 200 50 224 L48 197Z'],
  ['Shins', 'M40 187 L48 194 49 233 44 233 Q37 205 40 187Z'],
]
const back: Region[] = [
  ['Traps', 'M53 32 L38 40 60 67 60 39Z'],
  ['Upper back', 'M42 46 L59 68 54 80 35 60Z'],
  ['Triceps', 'M24 64 L35 58 31 78 24 89 18 85Z'],
  ['Lats', 'M35 62 L55 81 50 103 41 96Z'],
  ['Lower back', 'M60 67 L60 121 43 110 42 97 50 103Z'],
  ['Glutes', 'M42 111 Q34 126 39 140 Q51 147 60 139 L60 122Z'],
  ['Adductors', 'M52 144 L60 140 57 166Z'],
  ['Hamstrings', 'M34 143 L38 140 51 145 57 167 53 185 47 174 40 185Z'],
  ['Calves', 'M40 187 L47 180 54 187 Q62 209 48 228 L43 228 Q35 202 40 187Z'],
]

const outline = 'M60 3 Q46 3 50 20 L54 28 53 33 37 40 Q22 40 24 64 L18 86 Q12 92 11 102 L6 119 2 130 6 142 10 139 12 127 15 133 16 128 13 120 26 93 34 67 41 95 40 116 Q27 141 40 179 L40 189 Q36 200 44 232 L36 245 Q34 251 50 247 L50 231 Q59 206 54 185 L60 140Z'

export function Body({ rear, colorFor, onSelect, stroke, base }: {
  rear: boolean; stroke: string; base: string
  colorFor: (muscle: Muscle) => string
  onSelect?: (muscle: Muscle) => void
}) {
  return (
    <>
      {[false, true].map(mirror => (
        <G key={String(mirror)} transform={mirror ? 'translate(120 0) scale(-1 1)' : undefined}
          stroke={stroke} strokeWidth={0.9} strokeLinejoin="round">
          <Path d={outline} fill={base} stroke="none" />
          {[...common, ...(rear ? back : front)].map(([muscle, path]) => (
            <Path key={muscle} onPress={onSelect ? () => onSelect(muscle) : undefined} d={path} fill={colorFor(muscle)} />
          ))}
        </G>
      ))}
    </>
  )
}

export function MuscleDiagram({ colorFor, onSelect, height = 268 }: {
  colorFor: (muscle: Muscle) => string
  height?: number
  onSelect?: (muscle: Muscle) => void
}) {
  const { colors } = useTheme()
  return (
    <View className="flex-row">
      {[front, back].map((_, i) => (
        <View key={i} className="flex-1 items-center gap-2">
          <Svg width="100%" height={height} viewBox="0 0 120 254">
            <Body rear={i === 1} colorFor={colorFor} onSelect={onSelect} stroke={colors.card} base={colors.border} />
          </Svg>
          <Text style={{ color: colors.muted }}>{i ? 'Back' : 'Front'}</Text>
        </View>
      ))}
    </View>
  )
}

export function MuscleMap({ counts, peak }: { counts: Map<string, number>; peak: number }) {
  const { colors } = useTheme()
  const color = (count: number) => heat[peak ? Math.ceil(count / peak * (heat.length - 1)) : 0]
  return (
    <View className="gap-3">
      <MuscleDiagram colorFor={muscle => color(counts.get(muscle) ?? 0)} />
      <View className="flex-row overflow-hidden rounded-full">
        {heat.map(backgroundColor => <View key={backgroundColor} className="h-2 flex-1" style={{ backgroundColor }} />)}
      </View>
      <View className="flex-row justify-between">
        <Text style={{ color: colors.muted }}>0 sets</Text>
        <Text style={{ color: colors.muted }}>{peak ? peak + (peak === 1 ? ' set' : ' sets') : 'Most trained'}</Text>
      </View>
    </View>
  )
}
