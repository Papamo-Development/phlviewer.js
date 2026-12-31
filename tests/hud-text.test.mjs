import assert from 'node:assert/strict'
import test from 'node:test'
import { bitmapFace, parseBitmapFont, textWidth } from '../src/reel/hud-font.ts'
import { drawHudText, hudScale, letterColors } from '../src/reel/hud-text.ts'

/** A WAD3 file with one font lump: `A` is 9 wide at (16, 28), `i` is 4 wide at (40, 28), a space is 5 wide. */
const fontWad = (name = 'CREDITSFONT', rowHeight = 14, pictureHeight = 64) => {
  const header = 16 + 256 * 4
  const lump = header + 256 * pictureHeight + 2 + 768
  const buffer = new ArrayBuffer(12 + lump + 32)
  const view = new DataView(buffer)
  const bytes = new Uint8Array(buffer)
  bytes.set([0x57, 0x41, 0x44, 0x33])
  view.setInt32(4, 1, true)
  view.setInt32(8, 12 + lump, true)
  const at = 12
  view.setInt32(at, 19, true)
  view.setInt32(at + 4, pictureHeight, true)
  view.setInt32(at + 8, 3, true)
  view.setInt32(at + 12, rowHeight, true)
  const glyph = (code, x, y, width) => {
    view.setUint16(at + 16 + code * 4, y * 256 + x, true)
    view.setUint16(at + 18 + code * 4, width, true)
  }
  glyph(32, 0, 0, 5)
  glyph(65, 16, 28, 9)
  glyph(105, 40, 28, 4)
  // Every pixel empty (255) except one lit pixel of `A`.
  bytes.fill(255, at + header, at + header + 256 * pictureHeight)
  bytes[at + header + 28 * 256 + 16] = 1
  const palette = at + header + 256 * pictureHeight + 2
  bytes.set([200, 200, 200], palette + 3)
  const entry = 12 + lump
  view.setInt32(entry, at, true)
  view.setInt32(entry + 4, lump, true)
  view.setInt32(entry + 8, lump, true)
  bytes[entry + 12] = 0x46
  bytes.set([...name].map((letter) => letter.charCodeAt(0)), entry + 16)
  return buffer
}

test('a font lump gives each letter its place and width in the 256 pixel wide picture', () => {
  const font = parseBitmapFont(fontWad(), 'creditsfont')
  assert.equal(font.height, 14)
  assert.deepEqual([font.origins[65 * 2], font.origins[65 * 2 + 1], font.widths[65]], [16, 28, 9])
  assert.equal(font.levels[28 * 256 + 16], 200)
  assert.equal(font.solid[28 * 256 + 16], 1)
  assert.equal(font.solid[0], 0)
  // Letters the font lacks take no room; a space does.
  assert.equal(textWidth(font, 'Ai A€'), 9 + 4 + 5 + 9)
  assert.equal(parseBitmapFont(fontWad(), 'font0'), null)
  assert.equal(parseBitmapFont(new ArrayBuffer(8), 'creditsfont'), null)
})

const message = (overrides = {}) => ({
  channel: 1, text: 'AA', startedAt: 10, expiresAt: 14, x: -1, y: 0.25, effect: 0,
  color: [255, 0, 0], effectColor: [0, 255, 0], fadeIn: 1, hold: 2, fadeOut: 1, effectTime: 0, ...overrides
})

test('a message fades in, holds and fades out as the game blends it', () => {
  const text = message()
  const level = (time) => letterColors(text, 2, 0, time)[0].own
  assert.equal(level(0), 0)
  assert.ok(Math.abs(level(0.5) - 127 / 256) < 0.01)
  assert.equal(level(1), 255 / 256)
  assert.equal(level(2.9), 255 / 256)
  assert.ok(Math.abs(level(3.5) - 128 / 256) < 0.01)
  assert.equal(level(4), 0)
})

test('a written-out message shows one letter per fade-in time, each settling from the effect colour', () => {
  const text = message({ effect: 2, fadeIn: 0.1, effectTime: 0.2, hold: 1, fadeOut: 0.5 })
  const at = (time) => letterColors(text, 3, 1, time)
  // The first letter's turn comes after one fade-in time.
  assert.deepEqual(at(0.05), [{ own: 0, effect: 0 }, { own: 0, effect: 0 }, { own: 0, effect: 0 }])
  const early = at(0.15)
  assert.ok(early[0].effect > 0.5 && early[0].own < 0.5)
  assert.deepEqual(early[1], { own: 0, effect: 0 })
  const settled = at(1)
  assert.deepEqual(settled, [{ own: 255 / 256, effect: 0 }, { own: 255 / 256, effect: 0 }, { own: 255 / 256, effect: 0 }])
  // The fade starts after every letter and line break has had its turn, plus the hold.
  assert.equal(at(1.4)[0].own, 255 / 256)
  assert.ok(at(1.65)[0].own < 0.6)
})

test('lines are centred on whole HUD pixels of a 480 tall screen and added to the picture', () => {
  const font = parseBitmapFont(fontWad(), 'creditsfont')
  const drawn = []
  const context = {
    save() {}, restore() {},
    drawImage(_image, sx, sy, sw, sh, x, y, w, h) { drawn.push([this.globalCompositeOperation, sx, sy, sw, sh, x, y, w, h]) }
  }
  // Without a canvas the tinted picture cannot be made; give the font one.
  font.tinted.set('255,0,0,additive', {})
  assert.equal(hudScale(960), 2)
  drawHudText(context, 1280, 960, bitmapFace(font), message({ text: 'AA\nA' }), 11.5)
  // Two lines of 14 at 25 % of 480; the first is 18 wide and the second 9, each centred in 640.
  assert.deepEqual(drawn, [
    ['lighter', 16, 28, 9, 14, 311 * 2, 120 * 2, 18, 28],
    ['lighter', 16, 28, 9, 14, 320 * 2, 120 * 2, 18, 28],
    ['lighter', 16, 28, 9, 14, 315 * 2, 134 * 2, 18, 28]
  ])
  drawn.length = 0
  drawHudText(context, 1280, 960, bitmapFace(font), message(), 14)
  drawHudText(context, 1280, 960, bitmapFace(font), message(), 9.9)
  assert.deepEqual(drawn, [])
})
