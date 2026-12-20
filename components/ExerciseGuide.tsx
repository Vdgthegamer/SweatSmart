import { ProgressLink } from './ProgressLink'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Alert, Linking, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { formGuide } from '../lib/formGuides'
import { demoLink, type LibraryExercise } from '../lib/learn'
import { useTheme } from '../lib/theme'
import { muscleName } from '../lib/training'
import { MuscleDiagram } from './MuscleMap'
import { Section } from './Section'

type Props = { exercise: LibraryExercise; onClose: () => void }

export function ExerciseGuide({ exercise, onClose }: Props) {
  const { colors } = useTheme()
  const steps = formGuide(exercise.name)
  const primary = muscleName(exercise.primary_muscle)
  const secondary = exercise.secondary_muscles.map(muscleName)
  const demo = demoLink(exercise)

  async function openDemo() {
    try {
      await Linking.openURL(demo.url)
    } catch {
      Alert.alert('Could not open the demonstration', 'Check that a browser is available and try again.')
    }
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <Pressable onPress={onClose} accessibilityRole="button" className="min-h-[44px] flex-row items-center gap-1 px-4 py-3">
          <Ionicons name="chevron-back" size={20} color={colors.accent} />
          <Text className="text-base font-semibold" style={{ color: colors.accent }}>Learn</Text>
        </Pressable>
        <ScrollView contentContainerClassName="gap-5 px-5 pb-8">
          <View className="gap-1">
            <Text accessibilityRole="header" className="text-3xl font-bold" style={{ color: colors.text }}>{exercise.name}</Text>
            <Text className="text-base capitalize" style={{ color: colors.muted }}>
              {[exercise.movement_type, exercise.equipment].filter(Boolean).join(' · ')}
            </Text>
          </View>
          <ProgressLink id={exercise.id} name={exercise.name} close={onClose} />
          <Section title="Muscles worked">
            <MuscleDiagram height={205} colorFor={m =>
              m === primary ? colors.accent : secondary.includes(m) ? colors.support : colors.border} />
            <Text className="font-semibold" style={{ color: colors.accent }}>● Primary · {exercise.primary_muscle}</Text>
            {secondary.length > 0 && (
              <Text style={{ color: colors.support }}>● Supporting · {exercise.secondary_muscles.join(', ')}</Text>
            )}
          </Section>
          <Section title="How to perform">
            {steps ? steps.map((step, index) => (
              <View className="gap-1" key={index}>
                <Text className="font-bold" style={{ color: colors.accent }}>
                  {['Set up', 'Movement', 'Form check'][index]}
                </Text>
                <Text className="text-base leading-6" style={{ color: colors.text }}>{step}</Text>
              </View>
            )) : <Text style={{ color: colors.muted }}>A written guide is not available for this exercise yet.</Text>}
            <Pressable accessibilityRole="link" onPress={openDemo}
              className="flex-row items-center justify-center gap-2 rounded-xl p-4" style={{ backgroundColor: colors.accent }}>
              <Ionicons name="play-circle-outline" size={22} color={colors.onAccent} />
              <Text className="shrink text-center font-bold" style={{ color: colors.onAccent }}>{demo.label}</Text>
            </Pressable>
          </Section>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}
