import assert from 'node:assert/strict'
import test from 'node:test'
import { registerHooks } from 'node:module'
import { defaults } from '../lib/reminders.ts'

// Use the actual scheduler with an in-memory adapter instead of loading native modules.
const mocks = {
  'react-native': "export const Platform={ OS:'ios' }",
  'expo-notifications': `
    export const SchedulableTriggerInputTypes = { WEEKLY:'weekly', DATE:'date' }
    export const pending = new Map()
    export const setNotificationHandler = () => {}
    export const getAllScheduledNotificationsAsync = async () => [...pending.values()]
    export const cancelScheduledNotificationAsync = async id => pending.delete(id)
    export const scheduleNotificationAsync = async req => {
      await new Promise(done=>setTimeout(done,2))
      pending.set(req.identifier,req)
    }
    export let prompts = 0
    export const getPermissionsAsync = async () => ({granted:false,canAskAgain:true})
    export const requestPermissionsAsync = async () => { prompts++; return {granted:false} }
  `,
}
const hooks = registerHooks({
  resolve(name,ctx,next) {
    if (Object.hasOwn(mocks,name)) return {shortCircuit:true,url:'data:text/javascript,'+encodeURIComponent(mocks[name])}
    if (name==='./reminders') return next('./reminders.ts',ctx)
    return next(name,ctx)
  },
})
const adapter = await import('expo-notifications')
const { restAlert, replaceAlerts, allowed } = await import('../lib/localAlerts.ts')
hooks.deregister()

test('rest adjustments replace the deadline, skip cancels even with pending writes',async()=>{
  const now = Date.now()
  await Promise.all([restAlert(now+90000),restAlert(now+105000)])
  assert.equal(adapter.pending.size,1)
  assert.equal(adapter.pending.get('sweatsmart-rest').trigger.date,now+105000)
  await Promise.all([restAlert(now+60000),restAlert(null)])
  assert.equal(adapter.pending.size,0)
})
test('disabling cancels repeats and snapshots without touching unrelated alerts',async()=>{
  adapter.pending.set('external',{identifier:'external'})
  await Promise.all([replaceAlerts('training',{...defaults,workout:true}),
    replaceAlerts('weekly',{...defaults,summary:true},[{id:'summary',date:new Date(Date.now()+90000)}]),
    replaceAlerts('training',defaults),replaceAlerts('weekly')])
  assert.deepEqual([...adapter.pending.keys()],['external'])
})
test('passive checks never request permission and denial is returned', async()=>{
  assert.equal(await allowed(),false)
  assert.equal(adapter.prompts,0)
  assert.equal(await allowed(true),false)
  assert.equal(adapter.prompts,1)
})
