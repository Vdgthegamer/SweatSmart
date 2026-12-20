import { Text } from 'react-native'
import { legal } from '../lib/legal'
import { useTheme } from '../lib/theme'
import { DetailScreen } from './DetailScreen'
import { Section } from './Section'

export function LegalPage({ page }: { page: keyof typeof legal }) {
  const { colors } = useTheme()
  const { title, sections } = legal[page]
  return (
    <DetailScreen title={title}>
      <Text style={{ color:colors.muted }}>Placeholder draft · TODO before publication</Text>
      {sections.map(([label, content]) => (
        <Section key={label} title={label}>
          <Text selectable className="text-base leading-6" style={{ color:colors.text }}>{content}</Text>
        </Section>
      ))}
    </DetailScreen>
  )
}
