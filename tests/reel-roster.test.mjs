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
  ],
  events: []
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

test('a player moved to the other team and back is listed on the team they play for', () => {
  const update = (time, team) => ({ type: 'player-update', time, player: 'demo-user:67', name: 'aflorencio', team })
  const moved = { ...events, players: events.players.map((entry) => (entry.ref === 'demo-user:67' ? { ...entry, teams: ['ct', 'terrorist'] } : entry)) }
  const roster = reelRoster({ ...moved, events: [update(0, 'ct'), update(1, 'terrorist'), update(2, 'ct')] })
  assert.equal(roster[1].team, 'ct')
})

test('a player who tried another name and went back is listed under the name in use', () => {
  const update = (time, name) => ({ type: 'player-update', time, player: 'steam:76561199874245307', name })
  const roster = reelRoster({ ...events, events: [update(0, 'naiverum'), update(54, 'Langley'), update(54.2, 'naiverum')] })
  assert.equal(roster[2].name, 'naiverum')
  assert.deepEqual(roster[2].names, ['naiverum', 'Langley'])
})
