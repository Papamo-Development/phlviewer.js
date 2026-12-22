import assert from 'node:assert/strict'
import { test } from 'node:test'
import { modelSequenceIndex } from '../src/reel/player-animation.ts'

// The tail of the two player sequence lists; both share sequences 0 to 82.
const shared = Array.from({ length: 83 }, (_, index) => `shared_${index}`)
const tail = ['gut_flinch', 'head_flinch', 'death1', 'death2', 'death3', 'head', 'gutshot', 'left', 'back', 'right', 'forward', 'crouch_die']
const shield = Array.from({ length: 16 }, (_, index) => `shield_${index}`)
const cs13 = [...shared, ...tail]
const cs16 = [...shared, ...shield, ...tail]

test('a CS 1.3 demo drawn with a CS 1.6 player model plays the sequence it names', () => {
  for (let sequence = 0; sequence < cs13.length; sequence++)
    assert.equal(cs16[modelSequenceIndex(sequence, cs16, true)], cs13[sequence])
})

test('sequences stay as they are for a CS 1.6 demo or a CS 1.3 model', () => {
  for (const sequence of [0, 19, 82, 83, 92, 110]) {
    assert.equal(modelSequenceIndex(sequence, cs16, false), sequence)
    assert.equal(modelSequenceIndex(sequence, cs13, true), sequence)
  }
  assert.equal(modelSequenceIndex(90, [], true), 90)
  assert.ok(Number.isNaN(modelSequenceIndex(NaN, cs16, true)))
})
