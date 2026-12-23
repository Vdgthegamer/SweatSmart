import { useRef, type ComponentProps } from 'react'
import { type GestureResponderEvent, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { clamp, overlayFrame, photoFrame, type Position } from '../../lib/shareCard'
import { cardInk as ink } from '../../lib/theme'
import { CardCanvas } from './CardCanvas'

const checker = Array.from({length:90}, (_,i) => {
  const row = Math.floor(i/5)
  return `M${(i%5)*2+row%2} ${row}h1v1h-1Z`
}).join('')

type Props = ComponentProps<typeof CardCanvas> & {
  mode: 'Photo' | 'Stats' | 'Design'
  change: (next: Position) => void
  swipe: (direction: number) => void
  dragging: (active:boolean) => void
}

function point(event:GestureResponderEvent) {
  const [a,b] = event.nativeEvent.touches
  if (!a) return null
  return b ? { x:(a.pageX+b.pageX)/2, y:(a.pageY+b.pageY)/2,
    distance:Math.hypot(b.pageX-a.pageX,b.pageY-a.pageY) } : { x:a.pageX, y:a.pageY, distance:0 }
}

export function Preview({ mode, change, swipe, dragging, ...canvas }: Props) {
  const { width, layers, art } = canvas
  const { h, style, transparent } = art
  const start = useRef<{ point: NonNullable<ReturnType<typeof point>>; from: Position } | null>(null)
  function begin(event:GestureResponderEvent) {
    const touch = point(event)
    if (!touch) return
    dragging(true)
    start.current = { point:touch, from:mode === 'Photo' ? layers.crop : layers.overlay }
  }
  function move(event:GestureResponderEvent) {
    if (mode === 'Design') return
    const touch = point(event)
    const initial = start.current
    if (!touch || !initial || !!initial.point.distance !== !!touch.distance) return begin(event)
    const { point:base, from } = initial
    const ratio = base.distance ? touch.distance/base.distance : 1
    const x = from.x + (touch.x-base.x)*540/width
    const y = from.y + (touch.y-base.y)*540/width
    if (mode === 'Photo' && layers.photo) {
      const zoom = Math.max(1,Math.min(4,from.zoom*ratio))
      const frame = photoFrame(layers.photo,h,{ x,y,zoom })
      change({ zoom, x:clamp(x,(frame.width-540)/2), y:clamp(y,(frame.height-h)/2) })
    } else {
      const box = overlayFrame(style,h,{ x,y,zoom:from.zoom*ratio })
      change({ zoom:box.zoom, x:box.left, y:box.offsetY })
    }
  }
  function finish(event?:GestureResponderEvent) {
    if (event && mode === 'Design' && start.current) {
      const dx = event.nativeEvent.pageX - start.current.point.x
      if (Math.abs(dx)>40) swipe(dx<0 ? 1 : -1)
    }
    dragging(false)
    start.current = null
  }
  return (
    <View style={{ alignSelf:'center', width, height:width*h/540, overflow:'hidden',
      borderRadius:14, backgroundColor:ink.checkerDark }}
      onStartShouldSetResponder={() => mode !== 'Design'}
      onMoveShouldSetResponder={e => mode === 'Design' && !!start.current &&
        Math.abs(e.nativeEvent.pageX-start.current.point.x)>12}
      onTouchStart={e => {
        const touch=point(e)
        if (touch && mode === 'Design') start.current={ point:touch, from:layers.crop }
      }}
      onResponderGrant={e => { if (mode !== 'Design') begin(e) }}
      onResponderMove={move} onResponderRelease={finish} onResponderTerminate={() => finish()}
      onResponderTerminationRequest={() => mode === 'Design'}>
      {transparent && (
        <Svg pointerEvents="none" width={width} height={width*1.8} viewBox="0 0 10 18" style={{position:'absolute'}}>
          <Path d={checker} fill={ink.checker} />
        </Svg>
      )}
      <CardCanvas {...canvas} />
    </View>
  )
}
