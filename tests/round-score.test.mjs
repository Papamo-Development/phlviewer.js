import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MatchEventExtractor } from '../src/Replay/MatchEvents.ts'
import { hasText, localizeText } from '../src/Replay/TextMessages.ts'
import { drawAnnouncement, drawRoundMvp, parseRoundMvp, roundMvpLines } from '../src/reel/announcement.ts'
import { toHighlightInput } from '../src/reel/replay-events.ts'
import { countRounds, matchStart } from '../src/reel/timeline-data.ts'

const bytes = (text) => [...text].map((c) => c.charCodeAt(0))
const message = (name, ...payload) => ({ type: 64, data: { name, payload: Uint8Array.from(payload) } })
const clock = message('RoundTime', 105, 0)
const win = (side) => message('TextMsg', 4, ...bytes(side === 'ct' ? '#CTs_Win' : '#Terrorists_Win'), 0)
const score = (ct, t) => [
  message('TeamScore', ...bytes('TERRORIST'), 0, t, 0),
  message('TeamScore', ...bytes('CT'), 0, ct, 0)
]
const players = [null, { name: 'a', model: 'gign', userId: '1' }, { name: 'b', model: 'terror', userId: '2' }]

/** One 40-second round every 50 seconds; `after` is the score sent with its win, `opening` one sent as it starts. */
const play = (rounds) => {
  const extractor = new MatchEventExtractor()
  let tick = 0
  const at = (time, ...data) => extractor.observe({ type: 0, time, tick: tick++, data }, players, 0, 'de_test')
  rounds.forEach(({ winner = 'ct', after, opening = [] }, index) => {
    const start = index * 50
    at(start, clock)
    for (const [delay, value] of opening) at(start + delay, ...score(...value))
    if (winner) at(start + 40, ...(after ? score(...after) : []), win(winner))
    else at(start + 40, message('DeathMsg', 1, 2, 0, ...bytes('ak47'), 0))
  })
  return toHighlightInput(extractor.finish(), rounds.length * 50)
}
const labels = (input) => countRounds(input).map((round) => round.label)

test('the round number starts over when a restart resets the score', () => {
  const input = play([
    { after: [1, 0] }, { after: [2, 0] }, { after: [2, 1], winner: 'terrorist' },
    { opening: [[0, [0, 0]]], after: [1, 0] }, { after: [2, 0] }, { winner: null }
  ])
  assert.deepEqual(labels(input), [1, 2, 3, 1, 2, 3])
  assert.equal(matchStart(input, 120), 0)
  assert.equal(matchStart(input, 260), 150)
})

test('rounds decided before the match went live are not counted in it', () => {
  const input = play([{ after: [0, 0] }, { after: [0, 0] }, { after: [1, 0] }, { after: [1, 1], winner: 'terrorist' }, { winner: null }])
  assert.deepEqual(labels(input), [1, 2, 1, 2, 3])
  assert.equal(matchStart(input, 230), 100)
})

test('a score reset some seconds into the first live round still starts the count there', () => {
  const input = play([{ after: [1, 0] }, { opening: [[3.4, [0, 0]]], after: [1, 0] }, { winner: null }])
  assert.deepEqual(labels(input), [1, 1, 2])
  assert.equal(matchStart(input, 60), 50)
})

test('a side switch keeps the count, also when 0-0 shows for a moment', () => {
  const input = play([{ after: [1, 0] }, { after: [2, 0] }, { opening: [[0, [0, 0]], [0.2, [0, 2]]], after: [1, 2] }, { winner: null }])
  assert.deepEqual(labels(input), [1, 2, 3, 4])
  assert.equal(matchStart(input, 190), 0)
})

test('a round replayed with the score kept has the same number again', () => {
  assert.deepEqual(labels(play([{ after: [1, 0] }, { winner: null }, { after: [2, 0] }, { winner: null }])), [1, 2, 2, 3])
})

test('a demo without a score still counts its rounds', () => {
  assert.deepEqual(labels(play([{}, {}, {}])), [1, 2, 3])
})

test('every round result has words, and an unknown token is not shown', () => {
  for (const token of ['#Bomb_Planted', '#Bomb_Defused', '#Target_Bombed', '#CTs_Win', '#Terrorists_Win', '#VIP_Not_Escaped'])
    assert.ok(hasText(token) && !localizeText(token).includes('_'), token)
  assert.equal(hasText('SECOND HALF'), true)
  assert.equal(hasText('#Something_Else'), false)
})

test('messages are centred where the game puts them and fade at their end', () => {
  const drawn = []
  const context = {
    save() {}, restore() {},
    fillText(text, x, y) { if (this.fillStyle !== '#000000') drawn.push([text, x, Math.round(y), this.globalAlpha]) }
  }
  drawAnnouncement(context, 1280, 720, 'Terrorists Win!', 2)
  drawAnnouncement(context, 1280, 720, 'Terrorists Win!', 0.2)
  drawAnnouncement(context, 1280, 720, 'Terrorists Win!', 0)
  drawRoundMvp(context, 1280, 720, ['CT win', 'MVP: xylo'], 1)
  assert.deepEqual(drawn, [
    ['Terrorists Win!', 640, 252, 1], ['Terrorists Win!', 640, 252, 0.5],
    ['CT win', 640, 166, 1], ['MVP: xylo', 640, 192, 1]
  ])
})

test('the MVP is read from the server message, and other HUD text is left alone', () => {
  const text = 'CT win\nMVP: a (b) c\nPain Train - damage (218)'
  const mvp = parseRoundMvp(text)
  assert.deepEqual(mvp, { side: 'ct', player: 'a (b) c', award: 'Pain Train - damage', value: 218 })
  assert.equal(roundMvpLines(mvp).join('\n'), text)
  assert.equal(parseRoundMvp('Type /ready\nMVP: x\nQuad (4)'), null)
  assert.equal(parseRoundMvp('WARMUP'), null)
})
