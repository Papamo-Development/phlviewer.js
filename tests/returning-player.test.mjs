import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MatchEventExtractor } from '../src/Replay/MatchEvents.ts'

const seat = (userId, name, model = 'gsg9') => ({ userId, name, model })
const run = (steps) => {
  const extractor = new MatchEventExtractor()
  steps.forEach((players, tick) => extractor.observe({ type: 0, time: tick, tick, data: [] }, players, 0, 'de_test'))
  return extractor.finish().players
}

test('a player without a Steam identity who reconnects stays one player', () => {
  const players = run([
    [null, seat(1, 'IceFire'), seat(2, 'kwey')],
    [null, null, seat(2, 'kwey')],
    // Back under a new user id, in another slot and on the other team.
    [null, null, seat(2, 'kwey'), seat(7, 'IceFire', 'leet')],
    [null, null, seat(2, 'kwey'), seat(7, 'IceFire', 'leet')]
  ])
  assert.deepEqual(players.map((player) => player.names), [['IceFire'], ['kwey']])
  assert.deepEqual(players[0].slots, [1, 3])
  assert.deepEqual(players[0].teams, ['ct', 'terrorist'])
})

test('two people playing at once under one name stay two players', () => {
  const players = run([
    [null, seat(1, 'Player')],
    [null, seat(1, 'Player'), seat(2, 'Player')]
  ])
  assert.equal(players.length, 2)
})

test('a new player who takes a leaver\'s slot under another name is a new player', () => {
  const players = run([
    [null, seat(1, 'IceFire')],
    [null, seat(5, 'orbz')]
  ])
  assert.deepEqual(players.map((player) => player.names), [['IceFire'], ['orbz']])
})
