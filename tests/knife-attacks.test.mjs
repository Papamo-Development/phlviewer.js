import assert from 'node:assert/strict'
import { test } from 'node:test'
import { KnifeAttacks, knifeAttackFromSound, knifeAttackSequence } from '../src/reel/knife-attacks.ts'

const sound = (name, overrides = {}) => ({
  time: 497.4794616699219, entityIndex: 5, name: `weapons/${name}.wav`, pitch: 100, stop: false, ...overrides
})
const labels = ['idle3', 'slash1', 'slash2', 'draw', 'stab', 'stab_miss', 'midslash1', 'midslash2']

test('the reported stab sound selects the knife hit animation rather than idle', () => {
  const attack = knifeAttackFromSound(sound('knife_stab'))
  assert.deepEqual(attack, { time: 497.4794616699219, entityIndex: 5, action: 'stab-hit' })
  assert.equal(labels[knifeAttackSequence(labels, attack.action, 1)], 'stab')
})

test('a secondary miss uses the recorded pitch to distinguish it from a primary slash', () => {
  const miss = knifeAttackFromSound(sound('knife_slash1', { pitch: 94 }))
  const slash = knifeAttackFromSound(sound('knife_slash2'))
  assert.equal(labels[knifeAttackSequence(labels, miss.action, 1)], 'stab_miss')
  assert.equal(labels[knifeAttackSequence(labels, slash.action, 2)], 'midslash2')
})

test('body and wall hits also play a slash; deployment, other guns and stop messages do not attack', () => {
  for (const name of ['knife_hit1', 'knife_hit4', 'knife_hitwall1']) {
    assert.equal(knifeAttackFromSound(sound(name)).action, 'slash')
  }
  for (const entry of [sound('knife_deploy1'), sound('ak47-1'), sound('knife_stab', { stop: true }), sound('knife_stab', { entityIndex: 0 })]) {
    assert.equal(knifeAttackFromSound(entry), null)
  }
})

test('a custom knife can fall back to its stab label without selecting idle for a missing action', () => {
  assert.equal(knifeAttackSequence(['idle', 'stab', 'stab_hit'], 'stab-hit', 1), 2)
  assert.equal(knifeAttackSequence(['idle', 'draw', 'stab'], 'stab-hit', 1), 2)
  assert.equal(knifeAttackSequence(['idle', 'draw'], 'stab-hit', 1), null)
})

test('decoding ahead never plays a stab early or twice, and repeated attacks on the same pose are delivered', () => {
  const attacks = new KnifeAttacks()
  attacks.add(sound('knife_stab'))
  attacks.add(sound('knife_stab', { time: 498.6 }))
  assert.deepEqual(attacks.take(497.47), [])
  assert.equal(attacks.take(497.47961428708146)[0].action, 'stab-hit')
  assert.deepEqual(attacks.take(497.5), [])
  assert.equal(attacks.take(498.6).length, 1)
})

test('seeking clears attacks decoded for the previous position', () => {
  const attacks = new KnifeAttacks()
  attacks.add(sound('knife_stab'))
  attacks.reset()
  assert.deepEqual(attacks.take(500), [])
  attacks.add(sound('knife_stab'))
  assert.equal(attacks.take(500).length, 1)
})
