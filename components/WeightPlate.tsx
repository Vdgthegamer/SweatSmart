import { memo } from 'react'
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg'
import { useTheme } from '../lib/theme'
import { logoPath } from './Brand'

const teeth = Array.from({length:48},(_,i)=>
  <Path key={i} d={i%4 ? 'M0 -89v5' : 'M0 -89v10'} transform={'rotate('+i*7.5+')'} />)

// Offset rims and a foreshortened face give the plate depth without a bitmap per accent.
export const WeightPlate = memo(function WeightPlate() {
  const {ink} = useTheme()
  return <Svg width="100%" height="100%" viewBox="0 0 230 244" accessible={false}>
    <Defs>
      <LinearGradient id="steel" x1="0%" y1="5%" x2="44%" y2="100%">
        {[ink.white,ink.mint,ink.plate,ink.deep,ink.rim,ink.white,ink.mint,ink.forest].map((c,i)=>
          <Stop key={i} offset={i/7} stopColor={c}/>)}
      </LinearGradient>
      <LinearGradient id="edge" x1="15%" y1="0%" x2="80%" y2="100%">
        <Stop offset="0" stopColor={ink.white}/>
        <Stop offset=".32" stopColor={ink.mint}/>
        <Stop offset=".72" stopColor={ink.plate}/>
        <Stop offset="1" stopColor={ink.mint}/>
      </LinearGradient>
      <RadialGradient id="face" cx="28%" cy="14%" rx="83%" ry="90%">
        <Stop offset="0" stopColor={ink.plate}/>
        <Stop offset=".55" stopColor={ink.forest}/>
        <Stop offset="1" stopColor={ink.carbon}/>
      </RadialGradient>
    </Defs>
    <G transform="translate(105 121) rotate(26) scale(.82 1)">
      <Circle r={111} cx={26} cy={8} fill={ink.carbon} opacity=".48"/>
      <Path d="M0 -110H24a110 110 0 0 1 0 220H0Z" fill="url(#steel)" stroke={ink.carbon} strokeWidth={2}/>
      {[8,17].map(x=><Path key={x} d={`M${x} -110a110 110 0 0 1 0 220`} fill="none" stroke={ink.carbon} opacity=".6" strokeWidth={3}/>)}
      <Circle r={110} fill="url(#face)" stroke="url(#edge)" strokeWidth={3}/>
      <Circle r={101} fill="none" stroke={ink.carbon} strokeWidth={9}/>
      <Circle r={103} fill="none" stroke="url(#steel)" strokeWidth={3}/>
      <Circle r={97} fill="none" stroke={ink.mint} opacity=".58"/>
      <G stroke={ink.mint} strokeWidth={3} opacity=".65">{teeth}</G>
      <Circle r={71} fill={ink.carbon} stroke="url(#edge)" strokeWidth={3}/>
      <Circle r={63} fill="url(#face)" stroke={ink.plate} strokeWidth={4}/>
      <G transform="rotate(-27) scale(.125) translate(-512 -512)">
        <Path d={logoPath} fill={ink.carbon} transform="translate(24 32)"/>
        <Path d={logoPath} fill="url(#edge)"/>
      </G>
    </G>
    <Path d="M193 27l4 17 16 4-16 4-4 17-4-17-16-4 16-4Z M26 171l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" fill={ink.white}/>
  </Svg>
})
