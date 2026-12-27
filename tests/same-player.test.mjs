import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MatchEventExtractor } from '../src/Replay/MatchEvents.ts'
import { seatAt, seatChanges } from '../src/reel/player-seat.ts'
import { currentRef, reelRoster } from '../src/reel/replay-events.ts'

const seat = (userId, name, model = 'gsg9', sid) => ({ userId, name, model, ...(sid ? { '*sid': sid } : {}) })
const STEAM = '76561198000000001'
const team = (slot, name) => ({ type: 70, data: { name: 'TeamInfo', payload: new Uint8Array([slot, ...Buffer.from(name), 0]) } })
const run = (steps) => {
  const extractor = new MatchEventExtractor()
  steps.forEach((step, tick) => {
    const [players, data] = Array.isArray(step[0]) ? step : [step, []]
    extractor.observe({ type: 0, time: tick, tick, data }, players, 0, 'de_test')
  })
  return extractor.finish()
}

test('bots added again under a temporary name are the players they are named after', () => {
  const events = run([
    [null, seat(1, 'ilkay'), seat(2, 'mivoto')],
    [null, seat(1, ''), seat(2, '')],
    [null, seat(5, '~mivoto'), seat(6, '16C_FILLER_9')],
    [null, seat(5, 'mivoto'), seat(6, 'ilkay')]
  ])
  const roster = reelRoster(events)
  assert.deepEqual(roster.map((player) => player.name).sort(), ['ilkay', 'mivoto'])
  const ilkay = roster.find((player) => player.name === 'ilkay')
  // The camera follows them from their first slot to their second.
  const seats = seatChanges(events, ilkay.ref)
  assert.equal(seatAt(seats, 0), 1)
  assert.equal(seatAt(seats, 3), 2)
  assert.equal(currentRef(events, 'demo-user:6'), ilkay.ref)
})

test('a stand-in bot is the player whose place it keeps, even while both are there', () => {
  const events = run([
    [null, seat(1, 'Zernox [sub]')],
    [null, seat(1, 'Zernox [sub]'), seat(2, 'Zernox', 'leet', STEAM)],
    [null, null, seat(2, 'Zernox', 'leet', STEAM)]
  ])
  const roster = reelRoster(events)
  assert.deepEqual(roster.map((player) => [player.ref, player.name]), [[`steam:${STEAM}`, 'Zernox']])
})

test('a stand-in who plays on after the player left keeps the player\'s name', () => {
  const roster = reelRoster(run([
    [null, seat(1, 'zairas')],
    [null, seat(1, ''), seat(2, '16C_SUB_1')],
    [null, seat(1, ''), seat(2, 'zairas [sub]')]
  ]))
  assert.deepEqual(roster.map((player) => player.name), ['zairas'])
})

test('a stand-in the server has not named yet is the player who just left', () => {
  const crowd = (name, id, model = 'gsg9') => [null, seat(1, 'kwey', 'leet'), seat(id, name, 'leet'), seat(3, 'ovan', model)]
  const roster = reelRoster(run([
    crowd('RichardZ', 12),
    // The same slot, and a whole round (over 30 s) under the temporary name.
    ...Array.from({ length: 40 }, () => crowd('16C_SUB_1', 13)),
    // A later event, so the recording lasts longer than the stand-in's first moment.
    crowd('16C_SUB_1', 13, 'sas')
  ]))
  assert.deepEqual(roster.map((player) => player.name).sort(), ['RichardZ', 'kwey', 'ovan'])
})

test('an unnamed stand-in is not given to someone who left on the other team or long before', () => {
  const stay = [null, seat(1, 'kwey', 'leet'), seat(12, ''), null]
  const held = (model) => [null, seat(1, 'kwey', model), seat(13, '16C_SUB_1', 'leet'), seat(3, '')]
  const long = [...Array.from({ length: 40 }, () => held('leet')), held('arctic')]
  const other = run([[null, seat(1, 'kwey', 'leet'), null, seat(3, 'ovan', 'gsg9')], ...long])
  assert.ok(reelRoster(other).some((player) => player.name === '16C_SUB_1'))
  const early = run([[null, seat(1, 'kwey', 'leet'), seat(12, 'RichardZ', 'leet'), null], ...Array(15).fill(stay), ...long])
  assert.ok(reelRoster(early).some((player) => player.name === '16C_SUB_1'))
})

test('a bot that left before it was named is not listed', () => {
  const roster = reelRoster(run([
    [null, seat(1, 'zairas'), seat(2, '16C_SUB_2')],
    [null, seat(1, 'zairas'), seat(2, '')]
  ]))
  assert.deepEqual(roster.map((player) => player.name), ['zairas'])
})

test('two Steam players under one name stay two players', () => {
  assert.equal(reelRoster(run([
    [null, seat(1, 'Player', 'gsg9', STEAM)],
    [null, null, seat(2, 'Player', 'gsg9', '76561198000000002')]
  ])).length, 2)
})

test('the team comes from the server when a custom character hides the model, and follows the side switch', () => {
  const players = [null, seat(1, 'aykn', '')]
  const events = run([
    [players, [team(1, 'TERRORIST')]],
    [players, []],
    [players, [team(1, 'CT')]]
  ])
  assert.equal(reelRoster(events, 1)[0].team, 'terrorist')
  assert.equal(reelRoster(events)[0].team, 'ct')
})
