import { Platform } from 'react-native'
import { G, Line, Path, Text } from 'react-native-svg'
import { accents, type Accent } from '../../lib/accents'
import { localDate } from '../../lib/dates'
import type { CardData, Format, Template } from '../../lib/shareCard'
import { cardInk as ink, dashboard } from '../../lib/theme'
import { Body } from '../MuscleMap'

export type Art = {
  data: CardData; style: Template; format: Format; h: number; accent: Accent
  transparent: boolean; page: number; record: number; caption: string
  mono: boolean; stats: CardData['stats']; showDate: boolean
}

export const logoPath = 'M858 202 786 426 741 351 420 493H722Q743 493 754 512L780 556Q792 576 778 596L624 820H166L278 676H529L601 608H280Q255 608 246 589Q238 574 247 556L317 412Q325 395 346 387L679 272 628 239Z'
export const color = (accent: Accent) => accent === 'Classic' ? dashboard.mint : accents[accent][1]
const codeFont = Platform.OS === 'ios' ? 'Menlo' : 'monospace'

// SVG doesn't wrap text. Budget extra space for wide characters, then shrink or ellipsize.
export function Label({ children, x = 270, y, size, width = 464, fill = ink.white, align = 'middle',
  mono = false, bold = true }: {
  children: string; x?: number; y: number; size: number; width?: number; fill?: string
  align?: 'start' | 'middle' | 'end'; mono?: boolean; bold?: boolean
}) {
  const chars = Array.from(children)
  const units = (c: string) => /[^\x20-\x7e]/.test(c) ? 1.08 : mono ? .63
    : /[MW@%mw]/.test(c) ? .98 : /[iIjlt .,:]/.test(c) ? .36 : /[A-Z]/.test(c) ? .76 : .61
  const demand = chars.reduce((n,c) => n + units(c),0)
  const min = Math.min(size, 15)
  let value = children
  if (demand * min > width) {
    let room = width / min - 1.1
    value = chars.slice(0, chars.findIndex(c => (room -= units(c)) < 0)).join('') + '…'
  }
  return (
    <Text x={x} y={y} textAnchor={align} fontFamily={mono ? codeFont : undefined}
      fontWeight={bold ? 'bold' : 'normal'} fontSize={Math.max(min, Math.min(size, width / demand))} fill={fill}>
      {value}
    </Text>
  )
}

export function Brand({ x, y, scale = 1, mark, text = ink.white }: {
  x:number; y:number; scale?:number; mark:string; text?:string
}) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Path fill={mark} transform="translate(-7 -29) scale(.043)"
        d={logoPath} />
      <Label x={37} y={1} align="start" size={24} fill={text}>SweatSmart</Label>
    </G>
  )
}

export function dateText({ date, endDate }: CardData) {
  if (endDate) {
    const short = (key:string) => localDate(key).toLocaleDateString('en-GB',{day:'numeric',month:'short'})
    return (short(date)+'–'+short(endDate)+' '+endDate.slice(0,4)).toUpperCase()
  }
  return localDate(date).toLocaleDateString('en-GB',{ day:'2-digit', month:'short', year:'numeric' }).toUpperCase()
}

export function Heading({ art, mark }: { art:Art; mark:string }) {
  const y = art.h * .111 + 8
  return (
    <G>
      <Brand x={39} y={y} mark={mark} />
      {art.showDate && <Label x={501} align="end" y={y} width={230} size={17} mono>{dateText(art.data)}</Label>}
    </G>
  )
}

export function Figures({ art, x, y, size }: { art:Art; x:number; y:number; size:number }) {
  const primary = color(art.accent)
  return (
    <G transform={`translate(${x} ${y}) scale(${size/254})`}>
      {[0,1].map(i => (
        <G key={i} transform={`translate(${i*134} 0)`}>
          <Body rear={i === 1} base={ink.slate} stroke={ink.night}
            colorFor={m => art.data.groups.includes(m) ? primary : ink.slate} />
        </G>
      ))}
    </G>
  )
}

export function muscleList(data: CardData) {
  return data.groups.slice(0,3).join(' · ') + (data.groups.length > 3 ? '  +' + (data.groups.length - 3) : '')
}

export function Numbers({ art, y, fill, width = 458 }: { art:Art; y:number; fill:string; width?:number }) {
  const cell = width / art.stats.length
  return (
    <G>
      {art.stats.map(({label,value},i) => {
        const x = 270 - width/2 + (i+.5)*cell
        return (
          <G key={label}>
            {i > 0 && <Line x1={x-cell/2} x2={x-cell/2} y1={y-38} y2={y+27} stroke={ink.white} strokeOpacity={.35} />}
            <Label x={x} y={y} fill={fill} size={54} width={cell-10} mono={art.mono}>{String(value)}</Label>
            <Label x={x} y={y+27} size={18} width={cell-8} bold={false}>{label}</Label>
          </G>
        )
      })}
    </G>
  )
}
