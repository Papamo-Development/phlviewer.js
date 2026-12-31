import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'vite'

test('the scout reports body animations before the picture reaches them', async () => {
  const server = await createServer({ configFile: false, logLevel: 'error', server: { middlewareMode: true, watch: null }, optimizeDeps: { noDiscovery: true } })
  try {
    const { BodyScout, SCOUT_SECONDS } = await server.ssrLoadModule('/src/reel/body-scout.ts')
    // Player 1 aims (sequence 4), then throws (sequence 9) at 10 s.
    const frames = [1, 2, 9.5, 10, 20].map((time) => ({ mapIndex: 0, frame: { time, sequence: time >= 10 ? 9 : 4 } }))
    const state = {
      maxPlayers: 2,
      entities: [null, { sequence: 4 }, { sequence: 7 }],
      feedFrame(frame) { this.entities[1] = { sequence: frame.sequence } }
    }
    const maps = [{ resources: { models: [], sounds: [], events: [] } }]
    const scout = new BodyScout(state, maps, () => frames.shift() ?? null)
    assert.deepEqual(scout.ahead(0), [], 'what the players do at the start is not coming')
    assert.deepEqual(scout.ahead(10 - SCOUT_SECONDS - 0.1), [], 'the throw is still out of reach')
    assert.deepEqual(scout.ahead(9), [{ time: 10, entityIndex: 1, sequence: 9 }])
    assert.deepEqual(scout.ahead(9.9), [{ time: 10, entityIndex: 1, sequence: 9 }], 'still coming')
    assert.deepEqual(scout.ahead(10), [], 'it has started')
    assert.deepEqual(scout.ahead(30), [], 'the end of the recording is no error')
  } finally {
    await server.close()
  }
})
