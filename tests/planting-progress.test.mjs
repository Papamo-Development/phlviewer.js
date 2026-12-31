import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PlantingProgress, drawPlantingProgress } from '../src/reel/planting-progress.ts'

test('CS 1.3 and CS 1.6 planting fills for three seconds, including crouching', () => {
  for (const pose of ['ref_shoot_c4', 'crouch_shoot_c4']) {
    const p = new PlantingProgress()
    p.update(10, 1, true, 'ref_aim_c4', false)
    assert.equal(p.at(10), null)
    p.update(11, 1, true, pose, false)
    assert.equal(p.at(11), 0)
    p.update(12.5, 1, true, 'crouch_shoot_c4', false)
    assert.equal(p.at(12.5), 0.5)
    assert.equal(p.at(14), null)
  }
})

test('cancelling, dying, completion, changing players and seeking cannot retain a planting bar', () => {
  for (const next of [
    [12, 1, true, 'ref_aim_c4', false], [12, 1, false, 'ref_shoot_c4', false],
    [12, 1, true, 'ref_shoot_c4', true], [12, 2, true, 'ref_aim_ak47', false],
    [9, 1, true, 'ref_aim_c4', false], [12, null, false, '', false]
  ]) {
    const p = new PlantingProgress()
    p.update(11, 1, true, 'ref_shoot_c4', false)
    p.update(...next)
    assert.equal(p.at(next[0]), null)
  }
})

test('the bar is the game\'s: half the screen wide, 64 pixels below the middle, a six-pixel fill', () => {
  const fills = []
  const ctx = { save() {}, restore() {}, fillRect(...args) { fills.push(args) } }
  drawPlantingProgress(ctx, 640, 480, null)
  assert.equal(fills.length, 0)
  drawPlantingProgress(ctx, 640, 480, 0.5)
  assert.deepEqual(fills[0], [162, 306, 158, 6])
  assert.deepEqual(fills.slice(1), [[161, 304, 319, 1], [160, 304, 1, 9], [479, 305, 1, 9], [160, 313, 319, 1]])
  fills.length = 0
  drawPlantingProgress(ctx, 640, 480, 7)
  assert.equal(fills[0][2], 316)
})

test("the report's late placement pose still shows progress at 549.244 seconds", () => {
  const p = new PlantingProgress()
  p.update(546.6, 3, true, 'crouch_shoot_c4', false)
  p.update(549.2, 3, true, 'crouch_aim_c4', false)
  assert.ok(p.at(549.244) > 0.85)
  assert.ok(p.at(549.244) < 1)
  p.update(550, 3, true, 'ref_aim_onehanded', true)
  assert.equal(p.at(550), null)
})
