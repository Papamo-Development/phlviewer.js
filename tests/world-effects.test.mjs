import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blindingFor, blindnessAt, whiteoutAt } from '../src/reel/flash-blinding.ts'

test('a flashbang in view whites the screen out, then fades', () => {
  const blinding = blindingFor(10, { distance: 100, facing: 1 })
  assert.equal(whiteoutAt([blinding], 9.9), 0)
  assert.equal(whiteoutAt([blinding], 11), 1)
  const fading = whiteoutAt([blinding], 13)
  assert.ok(fading > 0 && fading < 1)
  assert.equal(whiteoutAt([blinding], 20), 0)
})

test('a flash behind the player blinds briefly; one behind a wall or out of range not at all', () => {
  const ahead = blindingFor(0, { distance: 300, facing: 1 })
  const behind = blindingFor(0, { distance: 300, facing: -1 })
  assert.ok(behind.hold + behind.fade < ahead.hold + ahead.fade)
  assert.equal(blindingFor(0, null), null)
  assert.equal(blindingFor(0, { distance: 2000, facing: 1 }), null)
})

test('the strongest of several flashes wins', () => {
  const near = blindingFor(0, { distance: 100, facing: 1 })
  const far = blindingFor(0, { distance: 1200, facing: 1 })
  assert.equal(whiteoutAt([far, near], 2), whiteoutAt([near], 2))
})

test('the blindness indicator counts down the strongest flash', () => {
  const near = blindingFor(0, { distance: 100, facing: 1 })
  const far = blindingFor(0.5, { distance: 1200, facing: 1 })
  const at1 = blindnessAt([near, far], 1)
  assert.equal(at1.total, near.hold + near.fade)
  assert.ok(Math.abs(at1.remaining - (at1.total - 1)) < 1e-9)
  assert.equal(blindnessAt([near], near.hold + near.fade + 0.01), null)
  assert.equal(blindnessAt([near], -0.1), null)
})
