import test from 'node:test'
import assert from 'node:assert/strict'
import { timeline } from '../lib/history.ts'
import { highlights } from '../lib/highlights.ts'
import {
  availableCards, center, delta, formats, historyCard, overlayFrame, pageSize, photoFrame, savedCard, templates,
} from '../lib/shareCard.ts'

const exercise = { name:'Bench press', id:'x', primary_muscle:'pecs', secondary_muscles:['front delts','tricep','Chest'] }
const sets = [8,7,6].map((reps,i) => ({ weight:String(70+5*i), reps:String(reps), feel:3 }))
const draft = { id:'private-id', type:'Push', date:'2026-01-02', unit:'kg', blocks:[{ exercise, sets, closed:true }] }
const run = { name:'Running', minutes:20, km:3.5, notes:'private note', kcal:156, intensity:'Moderate' }

test('cards use session totals and unique muscle groups without private fields',()=>{
  const data = savedCard(draft,[])
  assert.equal(data.title,'Push Day')
  assert.deepEqual(data.groups,['Chest','Shoulders','Triceps'])
  assert.deepEqual(data.stats.map(s=>s.value),[1,3,21])
  assert.deepEqual(data.lines,[{name:'Bench press',sets:'3',total:'21'}])
  assert.doesNotMatch(JSON.stringify(data), /private-id|feel|weight/)
  assert.ok(!availableCards(data).includes('Personal record'))
})

test('completion and history agree on baselines, true records and improvements',()=>{
  const workouts = ['2026-01-01',draft.date].map((performed_on,i)=>({ performed_on, id:String(i), day_type:'Push' }))
  const lifts = [75,70,75,80].map((weight_kg,i)=>({
    workout_id:i?'1':'0', workouts:workouts[i?1:0], exercises:exercise, exercise_id:'x', created_at:String(i),
    weight_kg,reps:i ? Number(sets[i-1].reps) : 8,
  }))
  const [first,next] = timeline(workouts,lifts,'kg')
  assert.equal(historyCard(first,'kg').records.length,0)
  const wins = highlights(draft,{days:['2026-01-01'],lifts:[lifts[0]]},draft.date).records
  const data = historyCard(next,'kg')
  assert.deepEqual(availableCards(data),templates)
  assert.deepEqual(data.records.map(delta),savedCard(draft,wins).records.map(delta))
  assert.equal(delta(data.records[0]),'+5 kg')
  const lbs = historyCard(timeline(workouts,lifts,'lb')[1],'lb')
  assert.equal(delta(lbs.records[0]),'+11.02 lb')
  assert.equal(historyCard(timeline([workouts[1]],lifts,'kg')[0],'kg').records.length,0)
})

test('cardio and mixed days show actual activity data and omit notes',()=>{
  const solo = savedCard({...draft,type:'Other',blocks:[],activities:[run]},[])
  assert.equal(solo.title,'Running')
  assert.deepEqual(availableCards(solo),['Gym receipt','Minimal','Glass'])
  assert.deepEqual(solo.stats.map(s=>s.value),[1,20,3.5])
  const mixed = savedCard({...draft,activities:[run]},[])
  assert.deepEqual(mixed.stats.map(s=>s.value),[1,3,21,20])
  assert.equal(mixed.lines.at(-1).total,'20 min')
  assert.doesNotMatch(JSON.stringify(mixed),/private note|Moderate|kcal/)
})

test('all formats keep zoomed photos covering the frame and moved overlays within the canvas',()=>{
  for (const h of Object.values(formats)) {
    for (const pos of [center,{ x:9999,y:-9999,zoom:4 },{ x:-9999,y:9999,zoom:.2 }]) {
      for (const photo of [{width:320,height:1080},{width:1600,height:900}]) {
        const f = photoFrame(photo,h,pos)
        assert.ok(f.left <= 1e-6 && f.top <= 1e-6)
        assert.ok(f.left+f.width >= 540-1e-6 && f.top+f.height >= h-1e-6)
      }
      for (const style of ['Glass','Minimal','Photo map']) {
        const f = overlayFrame(style,h,pos)
        assert.ok(f.top >= 0 && f.top+f.height*f.zoom<=h)
        assert.ok(Math.abs(f.left)+242*f.zoom<=270)
      }
    }
  }
})

test('large receipts retain all exercises and calculate full-session totals',()=>{
  const data = savedCard({...draft,blocks:Array.from({length:19},(_,i)=>({exercise:{...exercise,name:'Lift '+i},sets}))},[])
  for(const format of Object.keys(formats)){
    const limit = pageSize(format)
    const pages = Array.from({length:Math.ceil(data.lines.length/limit)},(_,i)=>data.lines.slice(i*limit,(i+1)*limit))
    assert.equal(pages.flat().length,19)
    assert.equal(pages.at(-1).at(-1).name,'Lift 18')
    assert.equal(data.sets,57)
  }
})
