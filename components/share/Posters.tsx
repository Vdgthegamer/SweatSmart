import { Circle, Defs, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg'
import { accents } from '../../lib/accents'
import { delta, pageSize } from '../../lib/shareCard'
import { cardInk as ink } from '../../lib/theme'
import { logoPath } from '../Brand'
import { Brand, color, dateText, Figures, Heading, Label, muscleList, Numbers, type Art } from './Artwork'

export function MapPoster({ art }: { art:Art }) {
  const { h, data, accent, transparent } = art
  const mark = color(accent)
  const size = h*.36
  return (
    <G>
      {!transparent && <>
        <Defs>
          <RadialGradient id="field" cx="50%" cy="48%" rx="78%" ry="58%">
            <Stop offset="0" stopColor={accents[accent][2]} />
            <Stop offset="1" stopColor={ink.night} />
          </RadialGradient>
        </Defs>
        <Rect width={540} height={h} fill="url(#field)" />
        <G stroke={mark} strokeOpacity={.07}>
          {Array.from({length:11},(_,i) => <Line key={i} x1={45*(i+1)} x2={45*(i+1)} y1={h*.28} y2={h*.66} />)}
          {Array.from({length:9},(_,i) => <Line key={i} x1={20} x2={520} y1={h*(.3+i*.044)} y2={h*(.3+i*.044)} />)}
        </G>
      </>}
      <Heading art={art} mark={mark} />
      <Label y={h*.253} size={h*.094} mono={art.mono}>{data.title}</Label>
      <Figures art={art} x={270-size/2} y={h*.298} size={size} />
      <Label y={h*.708} size={21} fill={mark}>{muscleList(data)}</Label>
      <Line x1={39} x2={501} y1={h*.746} y2={h*.746} stroke={mark} strokeOpacity={.5} />
      <Numbers art={art} y={h*.85} fill={ink.white} />
    </G>
  )
}

const tear = Array.from({length:64},(_,i) => 'l7 ' + (i%2 ? -6 : 6)).join(' ')
const bars = Array.from({length:102},(_,i) =>
  <Rect key={i} x={i*3.5} width={[1,2,3,.7,3.2,1,0][(i*3+Math.floor(i/4))%7]} height={32} fill={ink.ink} />)

export function Receipt({ art }: { art:Art }) {
  const { data, h, format, transparent, accent, showDate } = art
  const max = pageSize(format)
  const lines = data.lines.slice(art.page*max, (art.page+1)*max)
  const pages = Math.ceil(data.lines.length/max)
  const length = Math.round(h*.814 - (max-lines.length)*Math.max(0, (h-540)*.07))
  const [dark,,deep] = accents[accent]
  const paper = 'M0 0' + tear + 'v' + length + tear.replaceAll('l7','l-7') + 'Z'
  const record = data.records[art.record]
  const line = (y:number) => <Line x1={27} x2={421} y1={y} y2={y} stroke={ink.ink} strokeDasharray="6 5" strokeWidth={1.6} />
  function row(name:string, count:string, total:string, y:number, bold = false) {
    const props = { y, size: bold ? 15 : 17, fill:ink.ink, mono:true, bold }
    return (
      <G>
        <Label {...props} x={27} width={228} align="start">{name}</Label>
        <Label {...props} x={310} width={50} align="end">{count}</Label>
        <Label {...props} x={421} width={100} align="end">{total}</Label>
      </G>
    )
  }
  const total = [data.sets && data.sets + ' SETS',data.reps && data.reps + ' REPS',data.minutes && data.minutes + ' MIN']
    .filter(Boolean).join('  ')
  const end = length * (record ? .64 : .72)
  const start = length*.285
  const spacing = (end-start-24)/Math.max(lines.length, 1)
  return (
    <G>
      {!transparent && <>
        <Defs>
          <LinearGradient id="wash" x1="0%" y1="0%" x2="75%" y2="100%">
            <Stop offset="0" stopColor={color(accent)} />
            <Stop offset="1" stopColor={deep} />
          </LinearGradient>
        </Defs>
        <Rect width={540} height={h} fill="url(#wash)" />
      </>}
      <G transform={`rotate(-3 270 ${h/2}) translate(46 ${(h-length)/2-3})`}>
        {!transparent && <Path d={paper} fill={ink.black} opacity={.24} y={10} x={-4} />}
        <Path d={paper} fill={ink.paper} />
        <Brand x={129} y={length*.093} scale={1.1} mark={ink.ink} text={ink.ink} />
        <Label x={224} y={length*.093+22} mono size={14} fill={ink.ink}>
          {pages>1 ? `WORKOUT RECEIPT   ${art.page+1}/${pages}` : 'WORKOUT RECEIPT'}
        </Label>
        {line(length*.17)}
        <Label x={27} y={length*.235} width={data.endDate ? 205 : 233} size={25} fill={ink.ink} align="start">{data.title}</Label>
        {showDate && <Label x={421} y={length*.235} width={data.endDate ? 180 : 155} size={data.endDate ? 13 : 16} mono fill={ink.ink} align="end">{dateText(data)}</Label>}
        {line(length*.255)}
        {row('MOVEMENT',data.sets ? 'SETS' : '',!data.sets ? 'MINUTES' : data.minutes ? 'REPS / MIN' : 'TOTAL REPS',start+10,true)}
        {lines.map((r,i) => (
          <G key={i}>{row(r.name,r.sets,r.total,start+10+spacing*(i+1))}</G>
        ))}
        {line(end)}
        <Label x={27} y={end+25} align="start" mono size={17} fill={ink.ink}>TOTAL</Label>
        <Label x={421} y={end+25} align="end" width={312} mono size={18} fill={ink.ink}>{total}</Label>
        {line(end+37)}
        {record && <G>
          <Label x={27} y={end+58} width={247} align="start" mono size={14} fill={dark}>{record.metric.toUpperCase() + ' PR'}</Label>
          <Label x={27} y={end+79} width={246} align="start" size={19} fill={ink.ink}>{record.name}</Label>
          <Label x={421} y={end+75} width={140} align="end" size={25} fill={ink.ink}>{record.value+' '+record.suffix}</Label>
        </G>}
        <G transform={`translate(46 ${length-68})`}>{bars}</G>
        <Label x={224} y={length-16} size={14} mono fill={ink.ink}>SEE YOU NEXT SESSION</Label>
      </G>
    </G>
  )
}

function Medal() {
  return (
    <G>
      <Circle r={180} cx={-5} cy={4} fill="url(#metal)" />
      <Circle r={180} stroke={ink.shine} strokeWidth={2} fill="url(#metal)" />
      <Circle r={171} stroke={ink.umber} strokeWidth={4} fill={ink.goldNight} />
      {Array.from({length:90},(_,i) => (
        <Line key={i} y1={-164} y2={i%5 ? -157 : -149} stroke={ink.gold} strokeWidth={i%5 ? 1 : 3} transform={`rotate(${4*i})`} />
      ))}
      {[141,137,133,129,125].map(r => <Circle key={r} r={r} fill="none" stroke={ink.bronze} />)}
      <Circle r={119} fill="url(#metal)" stroke={ink.shine} strokeWidth={2} />
      <Circle r={104} fill="none" stroke={ink.umber} />
      <Path fill={ink.umber} transform="translate(-85 -84) scale(.165)"
        d={logoPath} />
      <Path fill={ink.shine} d="M107 -167 Q109 -144 127 -142 Q110 -140 107 -117 Q105 -140 87 -142 Q105 -144 107 -167Z" />
    </G>
  )
}

export function RecordPoster({ art }: { art:Art }) {
  const { h, data, transparent, record } = art
  const best = data.records[record]
  if (!best) return null
  return (
    <G>
      <Defs>
        <LinearGradient id="metal" x1="0%" y1="25%" x2="100%" y2="78%">
          {[ink.bronze,ink.shine,ink.bronze,ink.gold,ink.shine,ink.bronze].map((c,i) =>
            <Stop key={i} offset={i/5} stopColor={c} />)}
        </LinearGradient>
        <RadialGradient id="glow" cx="50%" cy="43.6%" rx="55%" ry="34%">
          <Stop offset="0" stopColor={ink.bronze} />
          <Stop offset="1" stopColor={ink.goldNight} />
        </RadialGradient>
      </Defs>
      {!transparent && <Rect width={540} height={h} fill="url(#glow)" />}
      <Heading art={art} mark={ink.gold} />
      <Label y={h*.211} size={20} mono fill={ink.gold}>—  PERSONAL RECORD  —</Label>
      <G transform={`translate(270 ${h*.425}) scale(${h/1010})`}><Medal /></G>
      <Label y={h*.739} size={h*.132} mono={art.mono}>{best.value+' '+best.suffix}</Label>
      <Label y={h*.823} size={h*.05}>{best.name}</Label>
      <Label y={h*.889} size={21} fill={ink.gold}>{best.metric+'  ·  '+delta(best)+' from previous best'}</Label>
    </G>
  )
}
