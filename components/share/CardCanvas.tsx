import { type ComponentRef, type Ref } from 'react'
import { Image, PixelRatio, StyleSheet, View } from 'react-native'
import Svg, { Defs, G, Line, LinearGradient, Rect, Stop } from 'react-native-svg'
import { isPhoto, overlayFrame, photoFrame, type Position } from '../../lib/shareCard'
import { cardInk as ink } from '../../lib/theme'
import { Brand, color, dateText, Figures, Label, muscleList, Numbers, type Art } from './Artwork'
import { MapPoster, Receipt, RecordPoster } from './Posters'

export type Photo = { uri:string; width:number; height:number }
export type Layers = {
  photo: Photo | null
  crop: Position
  overlay: Position
  shade: number
  blur: number
  opacity: number
  avatar?: string
}
type Props = {
  art: Art
  layers: Layers
  target: Ref<ComponentRef<typeof View>>
  width: number
  loaded: (key:string) => void
  failed: (key:'avatar' | 'photo') => void
}

function PhotoText({ art, overlay, opacity }: { art:Art; overlay:Position; opacity:number }) {
  const mark = color(art.accent)
  const { style, data, h } = art
  const glass = style === 'Glass'
  const map = style === 'Photo map'
  const frame = overlayFrame(style,h,overlay)
  const size = Math.min(218,h*.276)
  const title = data.title + (style === 'Minimal' ? '.' : '')
  return (
    <G opacity={opacity}>
      {!art.transparent && <>
        <Defs>
          <LinearGradient id="photoShade" x1="0%" y1="0%" x2={map ? '100%' : '0%'} y2={map ? '0%' : '100%'}>
            <Stop offset="0" stopColor={ink.black} stopOpacity={map ? .74 : .45} />
            <Stop offset=".48" stopColor={ink.black} stopOpacity={map ? .36 : 0} />
            <Stop offset="1" stopColor={ink.black} stopOpacity={map ? 0 : .72} />
          </LinearGradient>
        </Defs>
        <Rect width={540} height={h} fill="url(#photoShade)" />
      </>}
      {style === 'Minimal' && <Brand x={35} y={h*.13} mark={mark} />}
      {art.showDate && <Label x={505} align="end" y={h*.128} width={225} size={16} mono>{dateText(data)}</Label>}
      <G transform={`translate(${270+frame.left} ${frame.top}) scale(${frame.zoom}) translate(-270 0)`}>
        {glass && <>
          <Defs>
            <LinearGradient id="frost" x1="0%" y1="0%" x2="95%" y2="100%">
              <Stop offset="0" stopColor={mark} stopOpacity=".33" />
              <Stop offset=".55" stopColor={ink.white} stopOpacity=".07" />
              <Stop offset="1" stopColor={mark} stopOpacity=".19" />
            </LinearGradient>
          </Defs>
          <Rect x={28} width={484} height={194} rx={29} fill={ink.night} fillOpacity={.7} />
          <Rect x={28} width={484} height={194} rx={29} fill="url(#frost)" stroke={ink.white} strokeOpacity={.77} />
          <Brand x={327} y={50} scale={.9} mark={mark} />
        </>}
        {map && <>
          <Brand x={36} y={26} mark={mark} />
          <Figures art={art} x={36} y={h*.18} size={size} />
          <Label x={36} y={h*.18+size+25} align="start" width={270} size={16}>{muscleList(data)}</Label>
        </>}
        <Label x={glass ? 54 : 36} y={map ? h*.145 : glass ? 55 : 54}
          align="start" width={map ? 270 : glass ? 250 : 465} mono={art.mono} size={map ? h*.061 : glass ? 40 : 64}>
          {title}
        </Label>
        <Line x1={glass ? 54 : 36} x2={glass ? 486 : 504} y1={frame.height-112} y2={frame.height-112}
          stroke={map ? mark : ink.white} strokeOpacity={map ? 1 : .45} strokeWidth={map ? 2 : 1} />
        <Numbers art={art} y={frame.height-49} width={glass ? 428 : 470} fill={glass ? mark : ink.white} />
      </G>
    </G>
  )
}

export function CardCanvas({ target, width, art, layers, loaded, failed }: Props) {
  const { style, h, transparent } = art
  const { photo, crop, overlay, shade, blur, opacity, avatar } = layers
  const useImage = isPhoto(style) && !transparent && photo
  const frame = useImage && photoFrame(useImage,h,crop)
  const glass = overlayFrame(style,h,overlay)
  // Capture the full-size inner view. Scaling the parent only affects the interactive preview.
  const unit = 2 / PixelRatio.get()
  const factor = width / (540*unit)
  const rect = { width:540*unit, height:h*unit }
  const left = (270+glass.left-242*glass.zoom)
  const top = glass.top
  const picture = (frost: boolean) => useImage && frame && (
    <Image key={useImage.uri} source={{uri:useImage.uri}} resizeMode="stretch" resizeMethod="scale" fadeDuration={0}
      onLoad={() => loaded(frost ? 'glass' : 'photo')} onError={() => failed('photo')}
      blurRadius={frost ? 16 : blur}
      style={{ position:'absolute', width:frame.width*unit, height:frame.height*unit,
        left:(frame.left-(frost ? left : 0))*unit, top:(frame.top-(frost ? top : 0))*unit }} />
  )
  return (
    <View style={{ width, height:width*h/540, overflow:'hidden' }} pointerEvents="none">
      <View collapsable={false} style={{ ...rect, transformOrigin:'top left', transform:[{scale:factor}] }}>
        <View collapsable={false} ref={target} style={{ ...rect, overflow:'hidden' }}>
          {picture(false)}
          {useImage && style === 'Glass' && (
            <View style={{ position:'absolute', overflow:'hidden', left:left*unit, top:top*unit,
              width:484*unit*glass.zoom, height:194*unit*glass.zoom, borderRadius:29*unit*glass.zoom }}>
              {picture(true)}
            </View>
          )}
          {!!useImage && <View style={[StyleSheet.absoluteFill,{backgroundColor:ink.black,opacity:shade}]} />}
          <Svg width={rect.width} height={rect.height} viewBox={`0 0 540 ${h}`} style={StyleSheet.absoluteFill}>
            {style === 'Muscle map' ? <MapPoster art={art} /> :
              style === 'Gym receipt' ? <Receipt art={art} /> :
              style === 'Personal record' ? <RecordPoster art={art} /> :
              <PhotoText art={art} overlay={overlay} opacity={opacity} />}
            {!!art.caption && <Label y={h*.958} x={avatar ? 69 : 270} width={avatar ? 433 : 464}
              size={18} align={avatar ? 'start' : 'middle'} mono={art.mono}>{art.caption}</Label>}
          </Svg>
          {!!avatar && <Image source={{uri:'data:image/jpeg;base64,'+avatar}} fadeDuration={0}
            onLoad={() => loaded('avatar')} onError={() => failed('avatar')}
            style={{ position:'absolute', left:35*unit, top:(h*.958-20)*unit,
              width:26*unit, height:26*unit, borderRadius:13*unit }} />}
        </View>
      </View>
    </View>
  )
}
