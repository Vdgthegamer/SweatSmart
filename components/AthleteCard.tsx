import { Image, Text, View } from 'react-native'
import { accents } from '../lib/accents'
import { experienceLevels, fitnessGoals } from '../lib/athlete'
import { dashboard, useTheme } from '../lib/theme'
import type { Profile } from '../lib/useProfile'
import { Swatches } from './AccentPicker'
import { Display, Track } from './Brand'
import { Choices } from './Choices'
import { FormInput } from './FormInput'
import { NameInput } from './NameInput'
import { ProfileBadges } from './ProfileBadges'
import { ProfilePhoto } from './ProfilePhoto'

type Props = {
  onPhotoBusy: (value:boolean) => void
  profile: Profile
  editing: boolean
  disabled: boolean
  edit: (value:Partial<Profile>) => void
}

export function AthleteCard({ profile:p, onPhotoBusy, editing, disabled, edit }: Props) {
  const { colors } = useTheme()
  const [,highlight,backgroundColor] = accents[p.banner]
  const name = p.display_name?.trim() || p.username || 'Athlete'
  return (
    <>
      <View className="flex-row items-center gap-4 p-5" style={{ backgroundColor }}>
        <Track base={backgroundColor} highlight={highlight} subdued />
        <View className="h-20 w-20 rounded-full border-2 p-1" style={{ borderColor:highlight }}>
          <View className="flex-1 items-center justify-center overflow-hidden rounded-full" style={{ backgroundColor:highlight }}>
            {p.avatar ? <Image accessibilityLabel="Profile photo" className="h-full w-full"
              source={{uri:'data:image/jpeg;base64,' + p.avatar}} /> :
              <Display size={40} maxFontSizeMultiplier={1.1} style={{ color:backgroundColor }}>{Array.from(name)[0]}</Display>}
          </View>
        </View>
        <View className="flex-1 gap-1">
          <Text className="text-2xl font-bold" style={{ color:dashboard.white }}>{name}</Text>
          {!!p.username && <Text style={{ color:highlight }}>@{p.username}</Text>}
          {!!p.experience && (
            <View className="mt-1 max-w-full self-start rounded-full px-2.5 py-1" style={{ backgroundColor:dashboard.carbon }}>
              <Text className="text-xs font-bold" style={{ color:highlight }}>{p.experience}</Text>
            </View>
          )}
        </View>
      </View>
      {editing ? (
        <View className="gap-4 p-4">
          <ProfilePhoto onBusy={onPhotoBusy} disabled={disabled} hasPhoto={!!p.avatar} change={avatar => edit({avatar})} />
          <Text className="font-semibold" style={{ color:colors.text }}>Profile banner</Text>
          <Swatches value={p.banner} disabled={disabled} choose={banner => edit({banner})} />
          <NameInput label="Display name" value={p.display_name} disabled={disabled} onChange={display_name => edit({display_name})} />
          <FormInput label="Username (3–24 letters, numbers or _)" editable={!disabled} autoCapitalize="none"
            autoCorrect={false} maxLength={24} value={p.username ?? ''} onChangeText={username => edit({username})} />
          <FormInput label="Bio" editable={!disabled} multiline maxLength={180} value={p.bio ?? ''} onChangeText={bio => edit({bio})} />
          <FormInput label="Height (cm)" editable={!disabled} keyboardType="decimal-pad"
            value={String(p.height_cm ?? '')} onChangeText={height_cm => edit({height_cm})} />
          <Choices label="Fitness goal" disabled={disabled} options={fitnessGoals} value={p.fitness_goal}
            onSelect={goal => edit({fitness_goal:goal === p.fitness_goal ? null : goal})} />
          <Choices label="Experience" disabled={disabled} options={experienceLevels} value={p.experience}
            onSelect={level => edit({experience:level === p.experience ? null : level})} />
          <FormInput label="Favourite exercise" editable={!disabled} maxLength={80}
            value={p.favourite_exercise ?? ''} onChangeText={favourite_exercise => edit({favourite_exercise})} />
        </View>
      ) : (
        <View className="gap-2 px-4 pt-4">
          {!!p.bio && <Text className="text-base" style={{color:colors.text}}>{p.bio}</Text>}
          {!!p.height_cm && <Text style={{color:colors.muted}}>Height · {p.height_cm} cm</Text>}
          {!!p.fitness_goal && <Text style={{color:colors.muted}}>Goal · {p.fitness_goal}</Text>}
          {!!p.favourite_exercise && <Text style={{color:colors.muted}}>Favourite exercise · {p.favourite_exercise}</Text>}
          <ProfileBadges ids={p.featured_badges} />
        </View>
      )}
    </>
  )
}
