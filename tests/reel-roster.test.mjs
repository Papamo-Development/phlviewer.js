import assert from 'node:assert/strict'
import { test } from 'node:test'
import { defaultReelPlayer, findReelPlayer, reelRoster } from '../src/reel/replay-events.ts'

const player = (ref, names, extra = {}) => ({
  ref, steamId64: null, userIds: [], slots: [1], names, models: [], teams: [], ...extra
})
const events = {
  players: [
    player('demo-user:1', ['BOT cruzr'], { teams: ['ct'] }),
    player('demo-user:9', ['']),
    player('demo-user:11', ['ghost'], { slots: [] }),
    player('demo-user:67', ['aflorencio'], { teams: ['terrorist', 'ct'] }),
    player('steam:76561199874245307', ['naiverum', 'Langley'], { steamId64: '76561199874245307' })
  ]
}

test('the roster lists named players who held a slot, with their last name and team', () => {
  const roster = reelRoster(events)
  assert.deepEqual(roster.map((entry) => entry.name), ['BOT cruzr', 'aflorencio', 'Langley'])
  assert.deepEqual(roster.map((entry) => entry.bot), [true, false, false])
  assert.equal(roster[1].team, 'ct')
})

test('without a choice the reel follows a Steam player, then a human, never a bot first', () => {
  const roster = reelRoster(events)
  assert.equal(defaultReelPlayer(roster), 'steam:76561199874245307')
  assert.equal(defaultReelPlayer(roster.slice(0, 2)), 'demo-user:67')
  assert.equal(defaultReelPlayer(roster.slice(0, 1)), 'demo-user:1')
  assert.equal(defaultReelPlayer([]), null)
})

test('a watcher is found by any name they used, ignoring case and clan tags', () => {
  const roster = reelRoster(events)
  assert.equal(findReelPlayer(roster, ['AFlorencio']), 'demo-user:67')
  assert.equal(findReelPlayer(roster, ['naiverum']), 'steam:76561199874245307')
  assert.equal(findReelPlayer(roster, ['nobody', 'langley']), 'steam:76561199874245307')
  assert.equal(findReelPlayer([{ ...roster[1], names: ['[OG] aflorencio'] }], ['aflorencio']), 'demo-user:67')
  assert.equal(findReelPlayer(roster, ['', 'cruzr']), null)
})
