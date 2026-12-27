import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  killIconName,
  muzzleFlashAttachment,
  parseHudText,
  parseMuzzleFlashType,
  parseSentences,
  shotSound,
  spatialize
} from '../src/reel/effect-rules.ts'

test('muzzle flash events pick an attachment and a sprite and scale', () => {
  assert.equal(muzzleFlashAttachment(5001), 0)
  assert.equal(muzzleFlashAttachment(5021), 2)
  assert.equal(muzzleFlashAttachment(5004), null)
  assert.deepEqual(parseMuzzleFlashType('22'), { sprite: 2, scale: 0.2 })
  assert.deepEqual(parseMuzzleFlashType('40'), { sprite: 0, scale: 0.4 })
  assert.deepEqual(parseMuzzleFlashType('1'), { sprite: 1, scale: 0.5 })
})

test('sounds fade with distance and pan to the side they come from', () => {
  // Facing +x (yaw 0): +y is to the left.
  const listener = { origin: [0, 0, 0], yaw: 0, entityIndex: 1 }
  const [left, right] = spatialize(listener, [0, 500, 0], 1, 0.8)
  assert.ok(left > right)
  assert.ok(Math.abs(left + right - 2 * 0.6) < 1e-9)
  assert.deepEqual(spatialize(listener, [2000, 0, 0], 1, 0.8), [0, 0])
})

test('silenced weapons use their silenced fire sounds', () => {
  assert.equal(shotSound({ entityIndex: 1, weapon: 'usp', args: { bparam2: 1 } }, 0).startsWith('weapons/usp'), true)
  assert.equal(shotSound({ entityIndex: 1, weapon: 'usp', args: {} }, 0), 'weapons/usp_unsil-1.wav')
  assert.equal(shotSound({ entityIndex: 1, weapon: 'm4a1', args: { bparam1: 1 } }, 0), 'weapons/m4a1-1.wav')
  assert.equal(shotSound({ entityIndex: 1, weapon: 'createsmoke', args: {} }, 0), null)
})

test('sentences and HUD sprite lists are parsed', () => {
  const sentences = parseSentences('// radio\nMRAD_terwin radio/terwin\nMRAD_GO radio/com_go')
  assert.equal(sentences.get('MRAD_TERWIN'), 'radio/terwin.wav')
  assert.equal(parseSentences('').get('MRAD_BOMBPL'), 'radio/bombpl.wav')
  const hud = parseHudText('3\nd_ak47 320 640hud1 192 80 48 16\nd_ak47 640 640hud1 192 80 48 16\nd_aug\t640 640hud1 148 240 44 16')
  assert.deepEqual(hud.map((entry) => [entry.name, entry.sheet, entry.x, entry.width]), [['d_ak47', '640hud1', 192, 48], ['d_aug', '640hud1', 148, 44]])
  assert.equal(killIconName('AK47'), 'd_ak47')
  assert.equal(killIconName('worldspawn'), 'd_skull')
})
