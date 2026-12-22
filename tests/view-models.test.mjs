import assert from 'node:assert/strict'
import { test } from 'node:test'
import { viewModelCandidates, viewModelMap } from '../src/reel/assets.ts'

test('stock weapons use the v_ model beside the p_ model', () => {
  assert.deepEqual(viewModelCandidates('models/p_ak47.mdl'), ['models/v_ak47.mdl'])
})

test('catalog skin folders map p.mdl to v.mdl', () => {
  assert.deepEqual(viewModelCandidates('models/project/ak47/neon_01/p.mdl'), [
    'models/project/ak47/neon_01/v.mdl'
  ])
})

test('an explicit mapping is tried first and paths are normalised', () => {
  const map = viewModelMap({ 'MODELS\\Winter\\abc\\p_abc.mdl': 'models/winter/def/v_sn_def.mdl' })
  assert.deepEqual(viewModelCandidates('models/winter/abc/p_abc.mdl', map), [
    'models/winter/def/v_sn_def.mdl',
    'models/winter/abc/v_abc.mdl'
  ])
})

test('models that are not p_ models have no candidates', () => {
  assert.deepEqual(viewModelCandidates('models/w_ak47.mdl'), [])
})

test('a skin without a mapping takes the only v.mdl of its weapon, then the stock gun', () => {
  const precached = [
    'models/16competitive/ak47/aaaaaaaaaaaaaaaa/p.mdl',
    'models/16competitive/ak47/bbbbbbbbbbbbbbbb/v.mdl',
    'models/16competitive/deagle/cccccccccccccccc/v.mdl'
  ]
  assert.deepEqual(viewModelCandidates('models/16competitive/ak47/aaaaaaaaaaaaaaaa/p.mdl', new Map(), precached), [
    'models/16competitive/ak47/aaaaaaaaaaaaaaaa/v.mdl',
    'models/16competitive/ak47/bbbbbbbbbbbbbbbb/v.mdl',
    'models/v_ak47.mdl'
  ])
})

test('two skins of one weapon cannot be told apart, so the stock gun is used', () => {
  const precached = [
    'models/16competitive/ak47/bbbbbbbbbbbbbbbb/v.mdl',
    'models/16competitive/ak47/dddddddddddddddd/v.mdl'
  ]
  assert.deepEqual(viewModelCandidates('models/16competitive/ak47/aaaaaaaaaaaaaaaa/p.mdl', new Map(), precached), [
    'models/16competitive/ak47/aaaaaaaaaaaaaaaa/v.mdl',
    'models/v_ak47.mdl'
  ])
})
