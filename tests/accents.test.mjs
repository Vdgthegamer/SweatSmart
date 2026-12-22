import test from 'node:test'
import assert from 'node:assert/strict'
import { accentNames, accentColor, isAccent, accents } from '../lib/accents.ts'

function luminance(hex) {
  const rgb = hex.slice(1).match(/../g).map(v => parseInt(v,16)/255)
    .map(c => c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4)
  return rgb[0]*0.2126 + rgb[1]*0.7152 + rgb[2]*0.0722
}

test('accent storage accepts only known palettes and button labels preserve contrast', () => {
  assert.equal(accentNames.length,8)
  for (const v of [null,'constructor','unknown','__proto__']) assert.ok(!isAccent(v))
  for (const name of accentNames) {
    assert.ok(isAccent(name))
    const bright = luminance(accentColor(name,true)) + .05
    assert.ok(1.05 / (luminance(accentColor(name,false)) + .05) >= 4.5)
    assert.ok(bright / (luminance('#062A20') + .05) >= 4.5)
    assert.ok(bright / (luminance(accents[name][2]) + .05) >= 4.5)
  }
})
