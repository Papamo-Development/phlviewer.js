import assert from 'node:assert/strict'
import { test } from 'node:test'
import { normalizeAngle, advancePlayerPose, createGaitState } from '../src/reel/player-animation.ts'

// replay-session.ts imports the parser, so the pitch helper is checked through a copy of its rule.
const viewPitch = (network) => Math.max(-89, Math.min(89, ((((network + 180) % 360) + 360) % 360 - 180) * -3))

test('network pitch near 360 is a small angle, not a full turn', () => {
  assert.ok(Math.abs(viewPitch(359.58) - 1.26) < 0.01)
  assert.equal(viewPitch(0) + 0, 0)
  assert.equal(viewPitch(10), -30)
  assert.equal(viewPitch(40), -89)
})

test('normalizeAngle wraps to ±180', () => {
  assert.equal(normalizeAngle(190), -170)
  assert.equal(normalizeAngle(-190), 170)
})

test('a still player keeps facing the view and does not advance the gait', () => {
  const state = createGaitState([0, 0, 0], 90)
  const entity = { sequence: 3, frame: 128, gaitsequence: 1 }
  const gait = { frameCount: 30, fps: 30, linearMovementX: 80 }
  advancePlayerPose(state, entity, [0, 0, 0], 90, 0, 0.1, 31, gait)
  const pose = advancePlayerPose(state, entity, [0, 0, 0], 90, 0, 0.1, 31, gait)
  assert.equal(pose.bodyYaw, 90)
  assert.equal(pose.gaitFrame, 0)
  assert.equal(pose.frame, 15)
})

test('a running player advances the gait by distance covered', () => {
  const state = createGaitState([0, 0, 0], 0)
  const entity = { sequence: 3, frame: 0, gaitsequence: 4 }
  const gait = { frameCount: 20, fps: 30, linearMovementX: 100 }
  advancePlayerPose(state, entity, [0, 0, 0], 0, 0, 0.05, 1, gait)
  const pose = advancePlayerPose(state, entity, [12.5, 0, 0], 0, 0, 0.05, 1, gait)
  // Speed is measured since the last movement: 12.5 units over both 0.05 s
  // steps is 125 units/s, so this step covers 6.25 of a 100-unit, 20-frame loop.
  assert.ok(Math.abs(pose.gaitFrame - 1.25) < 1e-6)
  assert.equal(pose.bodyYaw, 0)
})
