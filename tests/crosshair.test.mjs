import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  CROSSHAIR_FRAME_RATE,
  CrosshairState,
  CrosshairTracker,
  drawCrosshair,
  hasCrosshair,
  restingCrosshair,
  restingDistance,
  tgaBlackMask,
  weaponDistances
} from '../src/reel/crosshair.ts'

const frame = 1 / CROSSHAIR_FRAME_RATE
const standing = { onGround: true, ducking: false, speed: 0 }

test('each weapon has the gap and growth of the game table', () => {
  assert.deepEqual(weaponDistances('ak47'), [4, 4])
  assert.deepEqual(weaponDistances('mp5navy'), [6, 3])
  assert.deepEqual(weaponDistances('m3'), [8, 6])
  assert.deepEqual(weaponDistances('aug'), [3, 3])
  assert.deepEqual(weaponDistances('knife'), [7, 3])
  assert.deepEqual(weaponDistances(null), [4, 3])
  assert.deepEqual(weaponDistances('unknown'), [4, 3])
})

test('sniper rifles have no crosshair', () => {
  for (const weapon of ['awp', 'scout', 'g3sg1', 'sg550']) assert.equal(hasCrosshair(weapon), false)
  for (const weapon of ['ak47', 'knife', 'sg552', null]) assert.equal(hasCrosshair(weapon), true)
})

test('jumping doubles the gap, running widens rifles, crouching halves pistols', () => {
  assert.equal(restingDistance('ak47', standing), 4)
  assert.equal(restingDistance('ak47', { ...standing, onGround: false }), 8)
  assert.equal(restingDistance('ak47', { ...standing, speed: 139 }), 4)
  assert.equal(restingDistance('ak47', { ...standing, speed: 140 }), 6)
  assert.equal(restingDistance('p90', { ...standing, speed: 169 }), 7)
  assert.equal(restingDistance('p90', { ...standing, speed: 170 }), 10)
  // Crouching does nothing for a rifle, and a crouched rifleman still widens by speed.
  assert.equal(restingDistance('ak47', { ...standing, ducking: true }), 4)
  assert.equal(restingDistance('deagle', { ...standing, ducking: true }), 4)
  // Pistols widen at any speed, as their speed limit is zero; crouching wins over that.
  assert.equal(restingDistance('deagle', standing), 12)
  assert.equal(restingDistance('deagle', { ...standing, ducking: true, speed: 80 }), 4)
  // Submachine guns only react to the air.
  assert.equal(restingDistance('mp5navy', { ...standing, speed: 250 }), 6)
  assert.equal(restingDistance('mp5navy', { ...standing, onGround: false }), 12)
  // Weapons without accuracy flags never change.
  assert.equal(restingDistance('knife', { onGround: false, ducking: true, speed: 250 }), 7)
  assert.equal(restingDistance('m3', { ...standing, onGround: false }), 8)
})

test('a crosshair starts at rest: the weapon gap, bars five long, full brightness', () => {
  assert.deepEqual(new CrosshairState().update(10, 'ak47', 0), { distance: 4, length: 5, alpha: 255 })
  assert.deepEqual(restingCrosshair('mp5navy'), { distance: 6, length: 5, alpha: 255 })
})

test('a shot widens the gap by the weapon growth, lengthens the bars and dims them', () => {
  const state = new CrosshairState()
  state.update(10, 'ak47', 0)
  const look = state.update(10 + frame, 'ak47', 1)
  assert.equal(look.distance, 8)
  assert.equal(look.length, 7)
  assert.equal(look.alpha, 215)
})

test('the gap stops at fifteen and the brightness at 120 in a long burst', () => {
  const state = new CrosshairState()
  state.update(0, 'ak47', 0)
  let look
  for (let shot = 1; shot <= 6; shot++) look = state.update(shot * frame, 'ak47', 1)
  assert.equal(look.distance, 15)
  assert.equal(look.length, 10)
  assert.equal(look.alpha, 120)
})

test('without shots the gap closes by 1.3 percent and a tenth each game frame', () => {
  const state = new CrosshairState()
  state.update(0, 'ak47', 0)
  state.update(frame, 'ak47', 1)
  const look = state.update(2 * frame, 'ak47', 0)
  assert.ok(Math.abs(look.distance - (8 - (8 * 0.013 + 0.1))) < 1e-9)
  assert.equal(look.alpha, 217)
  // Half a second later it is back at rest.
  assert.deepEqual(state.update(1, 'ak47', 0), { distance: 4, length: 5, alpha: 255 })
})

test('the result does not depend on how the time is cut into steps', () => {
  const coarse = new CrosshairState()
  const fine = new CrosshairState()
  coarse.update(0, 'm4a1', 0)
  fine.update(0, 'm4a1', 0)
  coarse.update(frame, 'm4a1', 1)
  fine.update(frame, 'm4a1', 1)
  const a = coarse.update(frame + 0.1, 'm4a1', 0)
  let b
  for (let step = 1; step <= 20; step++) b = fine.update(frame + step * 0.005, 'm4a1', 0)
  assert.ok(Math.abs(a.distance - b.distance) < 1e-6, `${a.distance} vs ${b.distance}`)
})

test('a shot in a step shorter than a game frame is kept for the next frame', () => {
  const state = new CrosshairState()
  state.update(0, 'ak47', 0)
  assert.equal(state.update(frame / 4, 'ak47', 1).distance, 4)
  assert.equal(state.update(frame, 'ak47', 0).distance, 8)
})

test('going back in time or jumping ahead starts at rest again', () => {
  const state = new CrosshairState()
  state.update(5, 'ak47', 0)
  state.update(5 + frame, 'ak47', 1)
  assert.deepEqual(state.update(4, 'ak47', 0), { distance: 4, length: 5, alpha: 255 })
  state.update(4 + frame, 'ak47', 1)
  assert.deepEqual(state.update(30, 'ak47', 0), { distance: 4, length: 5, alpha: 255 })
})

test('the stance sets the least gap at once', () => {
  const state = new CrosshairState()
  state.update(0, 'ak47', 0)
  const jump = state.update(frame, 'ak47', 0, { ...standing, onGround: false })
  assert.deepEqual(jump, { distance: 8, length: 5, alpha: 255 })
  // Landing: the gap closes over the next frames instead of snapping back.
  const landed = state.update(2 * frame, 'ak47', 0, standing)
  assert.ok(landed.distance < 8 && landed.distance > 7)
  assert.equal(landed.length, 6)
})

const player = (entityIndex, origin, more = {}) => ({
  entityIndex,
  alive: true,
  weaponModel: 'models/p_ak47.mdl',
  transform: { origin, angles: [0, 0, 0] },
  entity: { usehull: 0 },
  ...more
})
const sample = (time, players, shots = []) => ({ time, players, shots })

test('the tracker reads shots, speed and jumps from the samples', () => {
  const tracker = new CrosshairTracker()
  tracker.track(sample(1, [player(3, [0, 0, 0])]))
  assert.deepEqual(tracker.look(3), { distance: 4, length: 5, alpha: 255 })
  assert.equal(tracker.look(4), null)
  // 250 units a second: running.
  tracker.track(sample(1.02, [player(3, [5, 0, 0])]))
  assert.equal(tracker.look(3).distance, 6)
  // A shot by this player; one by someone else and a knife swing do not count.
  tracker.track(sample(1.03, [player(3, [5, 0, 0])], [
    { entityIndex: 3, weapon: 'ak47', args: {} },
    { entityIndex: 9, weapon: 'ak47', args: {} },
    { entityIndex: 3, weapon: 'knife', args: {} }
  ]))
  assert.equal(tracker.look(3).distance, 10)
  // The same moment again changes nothing.
  const before = tracker.look(3)
  tracker.track(sample(1.03, [player(3, [5, 0, 0])]))
  assert.deepEqual(tracker.look(3), before)
  // Rising fast, or the jump animation: in the air.
  tracker.track(sample(1.04, [player(3, [5, 0, 2.5])]))
  assert.ok(Math.abs(tracker.look(3).distance - (10 - (10 * 0.013 + 0.1))) < 1e-9)
  tracker.track(sample(2, [player(3, [5, 0, 2.5])]))
  tracker.track(sample(2.01, [player(3, [5, 0, 2.5])]), () => true)
  assert.equal(tracker.look(3).distance, 8)
  // The dead have none, and a seek back forgets the speed.
  tracker.track(sample(2.02, [player(3, [5, 0, 2.5], { alive: false })]))
  assert.equal(tracker.look(3), null)
  tracker.track(sample(0.5, [player(3, [900, 0, 0])]))
  assert.deepEqual(tracker.look(3), { distance: 4, length: 5, alpha: 255 })
})

test('a crouched pistol has half the gap', () => {
  const tracker = new CrosshairTracker()
  const crouched = player(2, [0, 0, 0], { weaponModel: 'models/p_deagle.mdl', entity: { usehull: 1 } })
  tracker.track(sample(1, [crouched]))
  assert.equal(tracker.look(2).distance, 4)
})

/** A canvas context that records the rectangles filled. */
const recorder = () => {
  const fills = []
  return {
    fills,
    save() {},
    restore() {},
    fillRect(x, y, w, h) {
      fills.push({ x, y, w, h, alpha: this.globalAlpha, style: this.fillStyle, mode: this.globalCompositeOperation })
    }
  }
}

test('the bars are where the game puts them on a 640 by 480 screen', () => {
  const context = recorder()
  drawCrosshair(context, 640, 480, { distance: 4, length: 5, alpha: 255 })
  assert.deepEqual(context.fills.map(({ x, y, w, h }) => [x, y, w, h]), [
    [312, 240, 5, 1],
    [324, 240, 5, 1],
    [320, 232, 1, 5],
    [320, 244, 1, 5]
  ])
  assert.ok(context.fills.every((fill) => fill.mode === 'lighter' && fill.style === 'rgb(50, 250, 50)' && fill.alpha === 1))
})

test('a gap with a fraction is cut to whole pixels, and a larger picture enlarges the same layout', () => {
  const context = recorder()
  drawCrosshair(context, 1280, 960, { distance: 7.6, length: 6, alpha: 200 }, { color: [255, 0, 0], translucent: false })
  assert.deepEqual(context.fills.map(({ x, y, w, h }) => [x, y, w, h]), [
    [307 * 2, 480, 12, 2],
    [327 * 2, 480, 12, 2],
    [640, 227 * 2, 2, 12],
    [640, 247 * 2, 2, 12]
  ])
  assert.ok(context.fills.every((fill) => fill.mode === 'source-over' && fill.style === 'rgb(255, 0, 0)'))
  assert.ok(Math.abs(context.fills[0].alpha - 200 / 255) < 1e-9)
})

test('the opacity of a 32-bit TGA is read, plain or run-length packed, bottom row first', () => {
  const header = (type) => [0, 0, type, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 2, 0, 32, 8]
  // Rows bottom to top: the file's first row is the picture's last.
  const plain = new Uint8Array([...header(2), 0, 0, 0, 10, 0, 0, 0, 20, 0, 0, 0, 30, 0, 0, 0, 40])
  const mask = tgaBlackMask(plain.buffer)
  assert.equal(mask.width, 2)
  assert.equal(mask.height, 2)
  assert.deepEqual([3, 7, 11, 15].map((index) => mask.data[index]), [30, 40, 10, 20])
  const packed = new Uint8Array([...header(10), 0x82, 0, 0, 0, 255, 0x00, 0, 0, 0, 7])
  assert.deepEqual([3, 7, 11, 15].map((index) => tgaBlackMask(packed.buffer).data[index]), [255, 7, 255, 255])
  assert.equal(tgaBlackMask(new Uint8Array(4).buffer), null)
})
