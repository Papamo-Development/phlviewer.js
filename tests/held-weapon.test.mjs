import assert from 'node:assert/strict'
import { test } from 'node:test'
import { heldModelOf, likelyWeapon, skinHeldModels, raisedAt } from '../src/reel/held-weapon.ts'

const base = { time: 100, shots: [], deaths: [], skinned: new Set(['ak47', 'm4a1', 'awp', 'm3', 'usp', 'glock18']), team: null }

test('a pose only one skinned weapon has names it', () => {
  assert.equal(likelyWeapon({ ...base, sequence: 45 }), 'm3')
  assert.equal(likelyWeapon({ ...base, sequence: 80 }), 'ak47')
})

test('weapons that share a pose are told apart by the nearest shot of the same life', () => {
  const shots = [{ time: 80, weapon: 'm4a1' }, { time: 130, weapon: 'awp' }]
  assert.equal(likelyWeapon({ ...base, sequence: 33, shots }), 'm4a1')
  assert.equal(likelyWeapon({ ...base, sequence: 33, shots, deaths: [90] }), 'awp')
})

test('a pistol nobody fired is the one the team starts with', () => {
  assert.equal(likelyWeapon({ ...base, sequence: 19, team: 'terrorist' }), 'glock18')
  assert.equal(likelyWeapon({ ...base, sequence: 19, team: 'ct' }), 'usp')
})

test('a flinch shows no weapon', () => {
  assert.equal(likelyWeapon({ ...base, sequence: 99 }), null)
})

test('the only skin of a weapon is drawn, and the stock gun when there are several', () => {
  const skins = skinHeldModels([
    'models/16competitive/m3/1706c9dee57ef39b/p.mdl',
    'models/16competitive/ak47/4343ab75abbb11f0/p.mdl',
    'models/16competitive/ak47/f408600784114138/p.mdl',
    'models/16competitive/player_t/ac8bdfc0a35c2f16/p.mdl'
  ])
  assert.deepEqual([...skins.keys()], ['m3', 'ak47'])
  assert.equal(heldModelOf('m3', skins), 'models/16competitive/m3/1706c9dee57ef39b/p.mdl')
  assert.equal(heldModelOf('ak47', skins), 'models/p_ak47.mdl')
  assert.equal(heldModelOf('mp5navy', skins), 'models/p_mp5.mdl')
})

test('a gun comes up from the moment the player changed to it, not from a late frame', () => {
  // A page drawing every 0.6 s: the change was 0.4 s before this frame.
  assert.equal(raisedAt(9.6, 10, 0.6), 9.6)
  // Not known, from before the last frame, or already read ahead of the picture: it starts now.
  assert.equal(raisedAt(null, 10, 0.6), 10)
  assert.equal(raisedAt(5, 10, 0.6), 10)
  assert.equal(raisedAt(10.02, 10, 0.6), 10)
})
