import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { platePlan, plates } from '../lib/plates'
import { useTheme } from '../lib/theme'
import type { Unit } from '../lib/weight'
import { Action } from './Action'
import { FormInput } from './FormInput'

export function PlateCalculator({ unit, weight, apply, disabled }: {
  unit:Unit; weight:string; apply:(weight:string)=>void; disabled:boolean
}) {
  const { colors } = useTheme()
  const [open, show] = useState(false)
  const [target, change] = useState('')
  const [bar, setBar] = useState(unit==='kg' ? '20' : '45')
  const [available, choose] = useState(plates[unit])
  const plan = open && platePlan(target,bar,available)
  return (
    <View>
      <Pressable accessibilityRole="button" accessibilityState={{expanded:open}} disabled={disabled}
        className="min-h-12 justify-center" onPress={()=>{ change(weight); show(!open) }}>
        <Text className="font-bold" style={{color:colors.accent}}>Plate calculator {open ? '−' : '+'}</Text>
      </Pressable>
      {plan && <View className="gap-3 rounded-2xl border p-3" style={{borderColor:colors.border}}>
        <View className="flex-row flex-wrap gap-3">
          <FormInput label={'Total ('+unit+')'} keyboardType="decimal-pad" value={target} onChangeText={change} />
          <FormInput label={'Bar ('+unit+')'} keyboardType="decimal-pad" value={bar} onChangeText={setBar} />
        </View>
        <Text style={{color:colors.muted}}>Available plates · assumes enough pairs</Text>
        <View className="flex-row flex-wrap gap-2">
          {plates[unit].map(p=>{
            const active=available.includes(p)
            return <Pressable key={p} accessibilityRole="checkbox" accessibilityState={{checked:active}}
              className="min-h-12 min-w-12 items-center justify-center rounded-xl px-2"
              style={{backgroundColor:active ? colors.accent : colors.background}}
              onPress={()=>choose(active ? available.filter(v=>v!==p) : [...available,p])}>
              <Text className="font-bold" style={{color:active ? colors.onAccent : colors.text}}>{p}</Text>
            </Pressable>
          })}
        </View>
        {plan.side ? <>
          <Text className="text-lg font-bold" style={{color:colors.text}}>
            {plan.side.length ? 'Each side · '+plan.side.map(([p,n])=>n+' × '+p+' '+unit).join('  +  ') : 'Bar only'}
          </Text>
          {!plan.exact && <Text style={{color:colors.muted}}>Exact load unavailable. Showing the closest lighter load.</Text>}
          <Action label={'Use '+plan.total+' '+unit} disabled={disabled} onPress={()=>{apply(String(plan.total));show(false)}} />
        </> : <Text style={{color:colors.muted}}>{target ? plan.error : 'Include the bar in your target.'}</Text>}
      </View>}
    </View>
  )
}
