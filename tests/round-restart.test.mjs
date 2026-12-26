import assert from 'node:assert/strict'
import { test } from 'node:test'
import { countRounds } from '../src/reel/timeline-data.ts'
import { glowLifetime, glowStrength } from '../src/reel/effect-rules.ts'

const round = (number, startTime, endTime, winner = 'ct') => ({ round: number, startTime, endTime, winner, sizes: { ct: 1, terrorist: 1 } })
const ends = (rounds, length) => countRounds({ kills: [], rounds }, length).map((entry) => entry.end)

test('a decided round lasts until just before the next one starts', () => {
  assert.deepEqual(ends([round(1, 4, 75), round(2, 80, 144), round(3, 155, 200, null)], 200), [79.9, 154.9, 200])
})

test('a long wait after a round, such as a side switch, is not all part of it', () => {
  assert.equal(ends([round(1, 0, 100), round(2, 160, 200, null)], 200)[0], 115)
})

test('the last round plays on for the usual restart delay, within the demo', () => {
  assert.deepEqual(ends([round(1, 0, 100)], 300), [105])
  assert.deepEqual(ends([round(1, 0, 100)], 102), [102])
})

test('a round cut off by a restart ends where the next one starts', () => {
  assert.equal(ends([round(1, 0, 40, null), round(2, 40, 90)], 95)[0], 40)
})

test('a restart right after the win never ends a round before its win', () => {
  assert.equal(ends([round(1, 0, 40), round(2, 40, 90)], 95)[0], 40)
})

test('the bomb light shows for its life, then fades over two seconds', () => {
  assert.equal(glowStrength(0.05, 0.1), 1)
  assert.ok(Math.abs(glowStrength(1.1, 0.1) - 0.5) < 1e-9)
  assert.equal(glowStrength(3, 0.1), 0)
  assert.ok(Math.abs(glowLifetime(0.1) - 2.1) < 1e-9)
})
