import { accents } from '../lib/accents.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
test('native splash uses the same logo, size and brand color as the reveal', () => {
  const read = file => readFileSync(new URL('../'+file,import.meta.url))
  const { expo } = JSON.parse(read('app.json'))
  const [,config] = expo.plugins.find(p=>Array.isArray(p) && p[0]==='expo-splash-screen')
  const png=read(config.image)
  assert.equal(png.readUInt32BE(16),1024)
  assert.equal(png.readUInt32BE(20),1024)
  assert.equal(png[25],6) // RGBA
  assert.equal(accents.Classic[2], config.backgroundColor)
  assert.ok(read('lib/theme.tsx').includes('forest: String(accents.Classic[2])'))
  assert.ok(read('components/Launch.tsx').includes("require('."+config.image+"')"))
  assert.ok(read('components/Launch.tsx').includes('width:'+config.imageWidth+', height:'+config.imageWidth))
})
