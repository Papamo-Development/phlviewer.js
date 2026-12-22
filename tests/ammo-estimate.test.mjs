import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AmmoEstimator, weaponFromModel } from '../src/reel/ammo-estimate.ts'

test('weapon names come from third-person models', () => {
  assert.equal(weaponFromModel('models/p_ak47.mdl'), 'ak47')
  assert.equal(weaponFromModel('models/p_mp5.mdl'), 'mp5navy')
  assert.equal(weaponFromModel('models/shield/p_shield_usp.mdl'), 'usp')
  assert.equal(weaponFromModel(null), null)
})

test('shots empty the magazine and a finished reload refills it from the reserve', () => {
  const ammo = new AmmoEstimator()
  ammo.update('ak47', 0, false)
  assert.deepEqual(ammo.get('ak47'), { clip: 30, reserve: 90 })
  ammo.update('ak47', 12, false)
  assert.deepEqual(ammo.get('ak47'), { clip: 18, reserve: 90 })
  ammo.update('ak47', 0, true)
  ammo.update('ak47', 0, true)
  assert.deepEqual(ammo.get('ak47'), { clip: 18, reserve: 90 })
  ammo.update('ak47', 0, false)
  assert.deepEqual(ammo.get('ak47'), { clip: 30, reserve: 78 })
})

test('each weapon keeps its own count, and knives have none', () => {
  const ammo = new AmmoEstimator()
  ammo.update('deagle', 3, false)
  ammo.update('knife', 0, false)
  ammo.update('ak47', 1, false)
  assert.deepEqual(ammo.get('deagle'), { clip: 4, reserve: 35 })
  assert.equal(ammo.get('knife'), null)
})

test('a shot from an empty magazine counts as a reload the demo missed', () => {
  const ammo = new AmmoEstimator()
  ammo.update('ak47', 30, false)
  assert.deepEqual(ammo.get('ak47'), { clip: 0, reserve: 90 })
  ammo.update('ak47', 1, false)
  assert.deepEqual(ammo.get('ak47'), { clip: 29, reserve: 60 })
})

test('a skin model names its weapon by folder', () => {
  assert.equal(weaponFromModel('models/16competitive/ak47/6f5cc44fbfc7717b/p.mdl'), 'ak47')
})
