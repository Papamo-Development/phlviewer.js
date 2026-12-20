import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  CLIP_LEAD_IN,
  findHighlightCandidates,
  pickMatchMvp,
  pickPlayerHighlights
} from '../src/reel/highlight-picker.ts'

const kill = (time, killer, victim, extra = {}) => ({
  time,
  round: 1,
  killer,
  victim,
  killerTeam: killer?.startsWith('ct') ? 'ct' : 'terrorist',
  victimTeam: victim.startsWith('ct') ? 'ct' : 'terrorist',
  weapon: 'ak47',
  headshot: false,
  teamKill: false,
  suicide: false,
  world: false,
  ...extra
})

const round = (number, winner, startTime = 0, endTime = 120) => ({
  round: number,
  startTime,
  endTime,
  winner,
  sizes: { ct: 5, terrorist: 5 }
})

test('an ace outranks single kills and is tagged', () => {
  const kills = [
    kill(10, 'ct1', 't1'),
    kill(12, 'ct1', 't2'),
    kill(14, 'ct1', 't3'),
    kill(16, 'ct1', 't4'),
    kill(18, 'ct1', 't5'),
    kill(11, 't1', 'ct2')
  ]
  const candidates = findHighlightCandidates({ kills, rounds: [round(1, 'ct')] })
  const ace = candidates.find((clip) => clip.player === 'ct1')
  assert.deepEqual(ace.tags.slice(0, 1), ['ace'])
  assert.equal(ace.killTimes.length, 5)
  assert.ok(ace.score > candidates.find((clip) => clip.player === 't1').score)
  assert.equal(pickMatchMvp(candidates), 'ct1')
})

test('clip window has lead-in and never starts before the round', () => {
  const [clip] = findHighlightCandidates({
    kills: [kill(2, 'ct1', 't1')],
    rounds: [round(1, 'ct', 0)]
  })
  assert.equal(clip.startTime, 0)
  const [later] = findHighlightCandidates({
    kills: [kill(30, 'ct1', 't1')],
    rounds: [round(1, 'ct', 0)]
  })
  assert.equal(later.startTime, 30 - CLIP_LEAD_IN)
})

test('kills spread too far apart keep the best stretch only', () => {
  const kills = [kill(5, 'ct1', 't1'), kill(40, 'ct1', 't2'), kill(42, 'ct1', 't3')]
  const [clip] = findHighlightCandidates({ kills, rounds: [round(1, 'ct')] })
  assert.deepEqual(clip.killTimes, [40, 42])
})

test('a won 1v3 clutch is tagged and scores the enemies left', () => {
  const kills = [
    kill(5, 't1', 'ct2'),
    kill(6, 't2', 'ct3'),
    kill(7, 't3', 'ct4'),
    kill(8, 't1', 'ct5'),
    kill(9, 'ct1', 't4'),
    kill(10, 'ct1', 't5'),
    kill(30, 'ct1', 't1'),
    kill(34, 'ct1', 't2'),
    kill(38, 'ct1', 't3')
  ]
  const candidates = findHighlightCandidates({ kills, rounds: [round(1, 'ct')] })
  const clutch = candidates.find((clip) => clip.player === 'ct1')
  assert.equal(clutch.tags[0], 'clutch')
  assert.ok(clutch.clutchAgainst >= 3)
})

test('team kills, suicides and world deaths never count', () => {
  const kills = [
    kill(5, 'ct1', 'ct2', { teamKill: true, victimTeam: 'ct' }),
    kill(6, 'ct1', 'ct1', { suicide: true, victimTeam: 'ct' }),
    kill(7, null, 't1', { world: true })
  ]
  assert.deepEqual(findHighlightCandidates({ kills, rounds: [round(1, null)] }), [])
})

test('player highlights are the best three without overlap, in match order', () => {
  const kills = []
  const rounds = []
  for (let number = 1; number <= 5; number++) {
    const start = number * 100
    rounds.push(round(number, 'ct', start, start + 90))
    for (let index = 0; index < number; index++) {
      kills.push({ ...kill(start + 10 + index, 'ct1', `t${index + 1}`), round: number })
    }
  }
  const picked = pickPlayerHighlights(findHighlightCandidates({ kills, rounds }), 'ct1')
  assert.deepEqual(
    picked.map((clip) => clip.round),
    [3, 4, 5]
  )
})
