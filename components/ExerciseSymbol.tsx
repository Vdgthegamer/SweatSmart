import Ionicons from '@expo/vector-icons/Ionicons'
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { equipmentGroup } from '../lib/learn'
import { useTheme } from '../lib/theme'
import type { Exercise } from '../lib/workout'

// Small line drawings in a 32-unit square. Unknown custom equipment gets a neutral symbol.
const bar = 'M3 22 29 10M7 14l6 14M3 17l4 9M19 4l6 14M25 6l4 9'
const machine = 'M3 28h26M6 27V5h17v7M10 25V10M19 27v-7h8M4 22h8M4 18h8M4 14h8M19 12h8'
const bench = 'M4 10h6v5H4zM16 16l11-5 2 4-11 5zM8 16v11m0 0h20l-5-9'
const drawings: Record<string,string> = {
  'Ab wheel': 'M2 19l5-1m23-5-13 3M14 5a7 11 0 1 0 5 22 7 11 0 1 0-5-22M13 5H9a7 11 0 0 0 5 22h5',
  Dumbbells: 'M10 22 22 10M3 19l10 10M2 24l6 6M19 3l10 10M24 2l6 6',
  Kettlebell: 'M10 12C2 0 30 0 22 12M10 12Q16 10 22 12C31 15 29 26 23 29H9C3 26 1 15 10 12ZM10 21q0-3 3-4',
  Barbell: bar, 'Trap bar': bar, 'EZ-bar': bar,
  'Roman chair': bench, 'Glute-ham developer': bench,
  Machine: machine, 'Plate-loaded machine': machine, 'Smith machine': machine,
  Cable: 'M6 27V7h13a4 4 0 1 1 4 4v8M18 24l5-5 5 5M5 28h10v-9H6m4-1V7',
  'Weight plate': 'M16 3a13 13 0 1 0 .01 0M16 13a3 3 0 1 0 .01 0M8 16a8 8 0 0 1 8-8m8 8a8 8 0 0 1-8 8',
  'Resistance band': 'M5 17 17 5a7 7 0 0 1 10 10L15 27A7 7 0 0 1 5 17ZM9 20 20 9a2 2 0 0 1 3 3L12 23a2 2 0 0 1-3-3Z',
  'Stability ball': 'M16 3a13 13 0 1 0 .01 0M5 10q7 0 17 17M10 5q10 2 17 17',
  'Hand gripper': 'M5 28 16 10l11 18M16 3a4 4 0 1 0 .01 0M4 27l6-10m18 10-6-10',
}

export function ExerciseSymbol({ exercise }: { exercise: Exercise }) {
  const { colors, accent } = useTheme()
  const movement = exercise.movement_type
  const color = accent === 'Monochrome' ? colors.accent : movement === 'push' ? colors.coral : movement === 'pull' ? colors.support
    : movement === 'legs' ? colors.violet : colors.accent
  const kind = equipmentGroup(exercise.equipment)
  const path = Object.hasOwn(drawings, kind) ? drawings[kind] : null
  return (
    <View className="h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: color + '1A' }}>
      {path ? (
        <Svg width={26} height={26} viewBox="0 0 32 32" accessible={false}>
          <Path d={path} stroke={color} strokeWidth={2.7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      ) : <Ionicons name={kind === 'Bodyweight' ? 'body' : 'fitness-outline'} size={25} color={color} />}
    </View>
  )
}
