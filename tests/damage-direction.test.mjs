import assert from 'node:assert/strict'
import { test } from 'node:test'
import { damageAt, damageSides, likeliestAttacker } from '../src/reel/damage-direction.ts'

test('arcs point at the damage source relative to the view', () => {
  // Facing +x (yaw 0): ahead is front, -y is right, +y is left.
  assert.deepEqual(damageSides([0, 0, 0], 0, [100, 0, 0]).map(Math.round), [1, 0, 0, 0])
  assert.deepEqual(damageSides([0, 0, 0], 0, [0, -100, 0]).map(Math.round), [0, 1, 0, 0])
  assert.deepEqual(damageSides([0, 0, 0], 0, [-100, 0, 0]).map(Math.round), [0, 0, 1, 0])
  assert.deepEqual(damageSides([0, 0, 0], 0, [0, 100, 0]).map(Math.round), [0, 0, 0, 1])
  // Facing +y (yaw 90), a shot from +x comes from the right.
  assert.deepEqual(damageSides([0, 0, 0], 90, [100, 0, 0]).map(Math.round), [0, 1, 0, 0])
  // No source lights every side, as world damage does in the game.
  assert.deepEqual(damageSides([0, 0, 0], 0, null), [1, 1, 1, 1])
})

test('arcs fade at two per second and hide below 0.4', () => {
  const hits = [{ time: 10, sides: [1, 0, 0, 0] }]
  assert.equal(damageAt(hits, 9.9)[0], 0)
  assert.equal(damageAt(hits, 10)[0], 1)
  assert.ok(Math.abs(damageAt(hits, 10.2)[0] - 0.6) < 1e-9)
  assert.equal(damageAt(hits, 10.6)[0], 0)
  // A weak side under the threshold is never shown.
  assert.equal(damageAt([{ time: 10, sides: [0, 0.35, 0, 0] }], 10)[1], 0)
})

test('the attacker is the enemy aiming closest, preferring one who just fired', () => {
  const target = [100, 0, 0]
  const aiming = { name: 'aiming', eye: [0, 0, 0], forward: [1, 0, 0], sinceShot: Infinity }
  const nearlyAiming = { name: 'fired', eye: [0, 0, 0], forward: [Math.cos(0.15), Math.sin(0.15), 0], sinceShot: 0.05 }
  const away = { name: 'away', eye: [0, 0, 0], forward: [0, 1, 0], sinceShot: 0 }
  assert.equal(likeliestAttacker(target, [aiming, away])?.name, 'aiming')
  assert.equal(likeliestAttacker(target, [aiming, nearlyAiming])?.name, 'fired')
  assert.equal(likeliestAttacker(target, [away]), null)
})
