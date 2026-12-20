import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MatchEventExtractor } from '../src/Replay/MatchEvents.ts'
import { decodeUtf8Bytes } from '../src/Replay/Utf8.ts'

const bytes = (text) => Uint8Array.from([...text].map((c) => c.charCodeAt(0)))
const roundTime = (seconds) => ({ type: 64, data: { name: 'RoundTime', payload: Uint8Array.of(seconds & 255, seconds >> 8) } })
const textMsg = (token) => ({ type: 65, data: { name: 'TextMsg', payload: Uint8Array.of(4, ...bytes(token), 0) } })
const death = (killer, victim) => ({ type: 66, data: { name: 'DeathMsg', payload: Uint8Array.of(killer, victim, 0, ...bytes('ak47'), 0) } })
const players = [null, { name: 'a', model: 'gign', userId: '1' }, { name: 'b', model: 'terror', userId: '2' }]

const run = (frames) => {
  const extractor = new MatchEventExtractor()
  let tick = 0
  for (const [time, ...messages] of frames) extractor.observe({ type: 0, time, tick: tick++, data: messages }, players, 0, 'de_test')
  return extractor.finish().events.filter((event) => event.type === 'round-start' || event.type === 'round-end')
}

test('freeze time, a bomb round end and an exit frag make one round each', () => {
  const events = run([
    [0, roundTime(15)],          // freeze time starts round 1
    [15, roundTime(105)],        // freeze time ends: same round
    [60, textMsg('#Target_Bombed')],
    [61, death(1, 2)],           // exit frag after the round ended
    [66, roundTime(15)],         // round 2 freeze time
    [81, roundTime(105)],
    [120, death(2, 1)],
    [121, textMsg('#Terrorists_Win')]
  ])
  assert.deepEqual(
    events.map((event) => [event.type, event.round, event.time, event.winner ?? null]),
    [
      ['round-start', 1, 0, null],
      ['round-end', 1, 60, 'terrorist'],
      ['round-start', 2, 66, null],
      ['round-end', 2, 121, 'terrorist']
    ]
  )
})

test('a defuse ends the round once even if a win message follows', () => {
  const events = run([[0, roundTime(105)], [50, textMsg('#Bomb_Defused')], [50, textMsg('#CTs_Win')]])
  assert.deepEqual(events.filter((event) => event.type === 'round-end').map((event) => event.winner), ['ct'])
})

test('UTF-8 names read byte by byte are decoded; invalid bytes are kept', () => {
  const raw = String.fromCharCode(...new TextEncoder().encode('︻デ═一'))
  assert.equal(decodeUtf8Bytes(raw), '︻デ═一')
  assert.equal(decodeUtf8Bytes('plain'), 'plain')
  assert.equal(decodeUtf8Bytes('caf\u00e9'), 'caf\u00e9')
})
