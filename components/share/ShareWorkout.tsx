import Ionicons from '@expo/vector-icons/Ionicons'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import * as Picker from 'expo-image-picker'
import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../../lib/auth'
import { exportCard } from '../../lib/cardExport'
import { availableCards, center, formats, isPhoto, pageSize, type CardData, type Format, type Template } from '../../lib/shareCard'
import { useTheme } from '../../lib/theme'
import { useProfile } from '../../lib/useProfile'
import { Action } from '../Action'
import type { Art } from './Artwork'
import type { Photo } from './CardCanvas'
import { Chip, DesignPicker, Group, Palette } from './Controls'
import { Preview } from './Preview'

async function preparePhoto(asset: Picker.ImagePickerAsset): Promise<Photo> {
  const { uri, width, height } = asset
  if (!width || !height) throw new Error('Invalid photo dimensions')
  // Glass renders a second, blurred copy. Limit decoded image memory for large camera photos.
  if (Math.max(width,height) <= 2400) return { uri, width, height }
  const image = await ImageManipulator.manipulate(uri)
    .resize(width > height ? {width:2400} : {height:2400}).renderAsync()
  return image.saveAsync({format:SaveFormat.JPEG, compress:.92})
}

export function ShareWorkout({ data, label = 'Share workout' }: { data: CardData; label?:string }) {
  const [open, setOpen] = useState(false)
  const { colors } = useTheme()
  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)}
        className="min-h-[48px] flex-row items-center justify-center gap-2 rounded-xl border p-3 active:opacity-60"
        style={{borderColor:colors.accent}}>
        <Ionicons name="share-social-outline" size={20} color={colors.accent} />
        <Text className="shrink text-base font-bold" style={{color:colors.accent}}>{label}</Text>
      </Pressable>
      {open && <Editor data={data} title={label} close={() => setOpen(false)} />}
    </>
  )
}

function Editor({ data, close, title }: { title:string; data:CardData; close:()=>void }) {
  const { colors, accent:initialAccent } = useTheme()
  const { width, height } = useWindowDimensions()
  const { profile } = useProfile(useAuth().session!.user.id)
  const target = useRef<ComponentRef<typeof View>>(null)
  const options = availableCards(data)
  const [selected, select] = useState(options[0])
  const style = options.includes(selected) ? selected : options[0]
  const [format, resize] = useState<Format>('Story')
  const [accent, recolor] = useState(initialAccent)
  const [transparent, toggle] = useState(false)
  const [mono, font] = useState(false)
  const [showDate, date] = useState(!isPhoto(style))
  const [hidden, hide] = useState<string[]>([])
  const [caption, write] = useState('')
  const [identity, identify] = useState(false)
  const [record, pick] = useState(0)
  const [page, turn] = useState(0)
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [crop, pan] = useState(center)
  const [overlay, move] = useState(center)
  const [adjustStats, adjust] = useState(false)
  const [shade, dim] = useState(.12)
  const [blur, soften] = useState(0)
  const [opacity, fade] = useState(1)
  const [busy, wait] = useState(false)
  const [dragging, drag] = useState(false)
  const [ready, mark] = useState<string[]>([])
  const [message, notify] = useState('')

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => notify(''), 5000)
    return () => clearTimeout(timer)
  }, [message])

  const h = formats[format]
  const previewWidth = Math.min(width-48, 396, Math.max(210,height*.51)*540/h)
  const photoStyle = isPhoto(style)
  const needsPhoto = photoStyle && !transparent
  const mode = photoStyle && (transparent || photo) ? (transparent || adjustStats ? 'Stats' : 'Photo') : 'Design'
  const pages = Math.ceil(data.lines.length/pageSize(format))
  const name = profile?.display_name?.trim() || profile?.username
  const avatar = identity ? profile?.avatar ?? undefined : undefined
  const art:Art = {
    data, h, style, format, accent, page, transparent, mono, showDate, record:Math.min(record,Math.max(0,data.records.length-1)),
    caption:[identity && name, caption.trim()].filter(Boolean).join(' · '),
    stats:data.stats.filter(s => !hidden.includes(s.label)),
  }
  const loading = (needsPhoto && !!photo && (!ready.includes('photo') || (style === 'Glass' && !ready.includes('glass'))))
    || (!!avatar && !ready.includes('avatar'))
  const disabled = busy || loading || (needsPhoto && !photo)

  function clearPhotoLoads() {
    mark(r => r.filter(k => k === 'avatar'))
    adjust(false)
  }

  function choose(next: Template) {
    if (style === next) return
    select(next)
    move(center)
    adjust(false)
    if (!isPhoto(next) || !photoStyle) clearPhotoLoads()
    if (next === 'Glass') mark(r => r.filter(k => k !== 'glass'))
    notify('')
  }

  async function addPhoto(camera:boolean) {
    wait(true)
    notify('')
    try {
      if (camera && !(await Picker.requestCameraPermissionsAsync()).granted) {
        notify('Allow camera access in Settings or choose a photo instead.')
        return
      }
      const settings: Picker.ImagePickerOptions = { mediaTypes:['images'], quality:.9, exif:false }
      const result = camera ? await Picker.launchCameraAsync(settings) : await Picker.launchImageLibraryAsync(settings)
      if (result.canceled) return
      const next = await preparePhoto(result.assets[0])
      if (next.uri !== photo?.uri) clearPhotoLoads()
      pan(center)
      setPhoto(next)
    } catch {
      notify('Could not open that photo. Try another image or check device permissions.')
    } finally { wait(false) }
  }

  async function send(save:boolean) {
    if (!target.current || disabled) return
    wait(true)
    notify('')
    try {
      notify(await exportCard(target.current,h,save))
    } catch {
      notify(save ? 'Could not save the PNG. Check storage and photo permissions.' : 'Could not share the PNG. Try Save instead.')
    } finally { wait(false) }
  }

  const dismiss = () => { if (!busy) close() }
  return (
    <Modal animationType="slide" onRequestClose={dismiss}>
      <SafeAreaView style={{ flex:1, backgroundColor:colors.background }}>
        <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View className="flex-row items-center justify-between px-4 py-1">
            <Text className="shrink text-xl font-bold" style={{color:colors.text}} accessibilityRole="header">{title}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" disabled={busy} onPress={dismiss}
              className="h-[44px] w-[44px] items-center justify-center">
              <Ionicons name="close" color={colors.text} size={25} />
            </Pressable>
          </View>
          <ScrollView scrollEnabled={!dragging} keyboardShouldPersistTaps="handled" pointerEvents={busy ? 'none':'auto'}
            contentContainerClassName="gap-3 pb-6" removeClippedSubviews={false}>
            <DesignPicker art={art} options={options} select={choose} />
            <Preview target={target} width={previewWidth} art={art} layers={{photo,crop,overlay,shade,blur,opacity,avatar}}
              mode={mode} dragging={drag} change={mode==='Photo' ? pan : move}
              swipe={d => choose(options[(options.indexOf(style)+d+options.length)%options.length])}
              loaded={key => mark(r => r.includes(key) ? r : [...r,key])}
              failed={key => {
                if (key === 'avatar') {
                  notify('Profile photo unavailable. Your profile was left off the card.')
                  identify(false)
                } else {
                  notify('Image unavailable. Try another photo.')
                  setPhoto(null)
                  clearPhotoLoads()
                }
              }} />
            <View className="gap-4 px-4">
              {needsPhoto && <Group>
                <Chip icon="images-outline" label={photo ? 'Replace' : 'Choose photo'} press={() => addPhoto(false)} />
                <Chip icon="camera-outline" label="Camera" press={() => addPhoto(true)} />
                {!!photo && <Chip label="Remove" press={() => { setPhoto(null); clearPhotoLoads() }} />}
              </Group>}
              {mode !== 'Design' && <>
                <Text style={{color:colors.muted}}>Drag or pinch the preview to move and resize the {mode.toLowerCase()}.</Text>
                <Group>
                  {!transparent && <Chip label="Photo" active={!adjustStats} press={() => adjust(false)} />}
                  <Chip label="Stats" active={mode==='Stats'} press={() => adjust(true)} />
                  <Chip label="Reset position" press={() => { move(center); pan(center) }} />
                </Group>
              </>}
              {style === 'Gym receipt' && pages>1 && (
                <Group label={`Receipt · exports page ${page+1} of ${pages}`}>
                  <Chip label="Previous" disabled={!page} press={() => turn(page-1)} />
                  <Chip label="Next" disabled={page+1>=pages} press={() => turn(page+1)} />
                </Group>
              )}
              {(style === 'Personal record' || style === 'Gym receipt') && data.records.length>1 && (
                <Group label="Featured record">
                  {data.records.map((r,i) => <Chip key={i} label={r.name+' · '+r.metric+' · '+r.value+' '+r.suffix}
                    active={art.record===i} press={() => pick(i)} />)}
                </Group>
              )}
              <Group label="Format">
                {(Object.keys(formats) as Format[]).map(f =>
                  <Chip key={f} label={{Story:'Story 9:16',Post:'Post 4:5',Square:'Square'}[f]} active={f===format}
                    press={() => { resize(f); turn(0); pan(center); move(center); notify('') }} />)}
              </Group>
              <Group label="Background">
                <Chip label={photoStyle ? 'Photo' : 'Color'} active={!transparent} press={() => { toggle(false); notify('') }} />
                <Chip label="Transparent PNG" active={transparent}
                  press={() => { toggle(true); clearPhotoLoads(); notify('') }} />
              </Group>
              {transparent && <Text style={{color:colors.muted}}>The checkerboard won’t appear in the exported overlay.</Text>}
              {style !== 'Personal record' && <Palette art={art} select={recolor} />}
              {photoStyle && (
                <Group label="Effects">
                  {needsPhoto && <>
                    <Chip label="Darken" active={shade>.12} press={() => dim(shade>.12 ? .12 : .46)} />
                    <Chip label="Blur" active={!!blur} press={() => soften(blur ? 0 : 7)} />
                  </>}
                  <Chip label={'Opacity '+Math.round(opacity*100)+'%'} press={() => fade(opacity===1 ? .8 : opacity===.8 ? .6 : 1)} />
                </Group>
              )}
              {(photoStyle || style === 'Muscle map') && (
                <Group label="Visible stats">
                  {data.stats.map(({label}) => {
                    const off = hidden.includes(label)
                    return <Chip key={label} active={!off} label={label} disabled={!off && art.stats.length===1}
                      press={() => hide(off ? hidden.filter(v=>v!==label) : [...hidden,label])} />
                  })}
                </Group>
              )}
              <Group label="Details">
                <Chip label="Date" active={showDate} press={() => date(!showDate)} />
                {style !== 'Gym receipt' && <Chip label="Mono font" active={mono} press={() => font(!mono)} />}
                {!!name && <Chip label={profile?.avatar ? 'Name & avatar' : 'My name'} active={identity}
                  press={() => { mark(r=>r.filter(k=>k!=='avatar')); identify(!identity) }} />}
              </Group>
              <TextInput accessibilityLabel="Caption" placeholder="Optional caption" value={caption} onChangeText={write}
                maxLength={40} placeholderTextColor={colors.muted} className="min-h-[48px] rounded-xl border px-4 py-3"
                style={{color:colors.text,borderColor:colors.border,backgroundColor:colors.card}} />
              <Text style={{color:colors.muted}}>Card photos stay on your device until you share them.</Text>
            </View>
          </ScrollView>
          <View className="gap-2 border-t p-3" style={{borderColor:colors.border,backgroundColor:colors.card}}>
            {!!message && <Text accessibilityRole="alert" style={{color:colors.text}}>{message}</Text>}
            {busy || loading ? <ActivityIndicator color={colors.accent} accessibilityLabel="Preparing card" /> : null}
            <View className="flex-row gap-3">
              <View className="flex-1"><Chip tall label="Save" icon="download-outline" disabled={disabled} press={() => send(true)} /></View>
              <View className="flex-1"><Action label="Share" disabled={disabled} onPress={() => send(false)} /></View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  )
}
