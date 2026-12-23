import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { useTheme } from '../lib/theme'
import { FormInput } from './FormInput'

export function WorkoutNote({label,value='',change,disabled=false}:{
  label:string; value?:string; change:(note:string)=>void; disabled?:boolean
}) {
  const {colors} = useTheme()
  const [open,show] = useState(false)
  return <View>
    <Pressable accessibilityRole="button" accessibilityState={{expanded:open}} onPress={()=>show(!open)}
      className="min-h-12 justify-center">
      <Text className="font-semibold" style={{color:colors.accent}}>{open ? 'Hide note' : (value ? 'Edit ' : '+ Add ')+label}</Text>
      {!open && !!value && <Text numberOfLines={2} style={{color:colors.muted}}>{value}</Text>}
    </Pressable>
    {open && <FormInput multiline maxLength={500} editable={!disabled} value={value} onChangeText={change}
      label={'Private '+label+' · '+value.length+'/500'} />}
  </View>
}
