import assert from 'node:assert/strict'
import { test } from 'node:test'
import { allyTagOpacity, allyTagScale } from '../src/reel/ally-tags.ts'

test('a label is largest close up and smallest far away', () => {
  assert.equal(allyTagScale(100), 80)
  assert.ok(allyTagScale(400) < allyTagScale(150))
  assert.equal(allyTagScale(20000), 30)
  assert.equal(allyTagScale(Number.NaN), 35)
})

test('a label fades smoothly at long range', () => {
  assert.equal(allyTagOpacity(1950), 1)
  assert.ok(allyTagOpacity(2700) > allyTagOpacity(3600))
  assert.ok(allyTagOpacity(3600) > allyTagOpacity(4800))
  assert.equal(allyTagOpacity(5400), 0)
})
