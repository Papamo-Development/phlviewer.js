import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'vite'

const frame = (time, ...data) => ({ type: 0, time, data, camera: { position: [0, 0, 0], orientation: [0, 0, 0] } })
const at = (x) => ({ 'origin[0]': x, 'origin[1]': 0, 'origin[2]': 0 })

test('a dead player leaves a body until the next round', async () => {
  const server = await createServer({ configFile: false, logLevel: 'error', server: { middlewareMode: true, watch: null }, optimizeDeps: { noDiscovery: true } })
  try {
    const { ReplayState } = await server.ssrLoadModule('/src/Replay/ReplayState.ts')
    const { SVC } = await server.ssrLoadModule('/src/Replay/ServiceMessages.ts')
    const state = new ReplayState()
    const entities = (states, removed = []) => {
      const entityStates = []
      for (const [index, delta] of Object.entries(states)) entityStates[index] = delta
      return { type: SVC.PACKETENTITIES, data: { entityStates, removedEntityIndices: removed } }
    }
    const roundTime = (seconds) => ({ type: 64, data: { name: 'RoundTime', payload: Uint8Array.from([seconds & 255, seconds >> 8]) } })

    // Slot 1 plays; slot 2 has joined but not spawned, so it never leaves a body.
    state.feedFrame(frame(1, roundTime(115), entities({ 1: { ...at(100), solid: 3, sequence: 4 }, 2: { ...at(0), solid: 0 } })), [], [], [])
    assert.deepEqual(Object.keys(state.corpses), [])

    // It dies: the body follows the death animation while the server sends it.
    state.feedFrame(frame(2, entities({ 1: { solid: 0, sequence: 101, frame: 40 } })), [], [], [])
    state.feedFrame(frame(3, entities({ 1: { frame: 255 } })), [], [], [])
    assert.deepEqual([state.corpses[1].sequence, state.corpses[1].frame, state.corpses[1]['origin[0]']], [101, 255, 100])
    assert.equal(state.corpses[2], undefined)

    // Hidden and moved to watch a teammate, then no longer sent: the body stays where it fell.
    state.feedFrame(frame(4, entities({ 1: { ...at(900), effects: 128 } })), [], [], [])
    state.feedFrame(frame(5, entities({}, [1])), [], [], [])
    assert.equal(state.corpses[1]['origin[0]'], 100)
    assert.equal(state.clone().corpses[1]['origin[0]'], 100)

    // The next round clears the bodies.
    state.feedFrame(frame(30, roundTime(115)), [], [], [])
    assert.equal(state.corpses[1], undefined)

    // A player who dies and is back at once, as in warmup, leaves none.
    state.feedFrame(frame(31, entities({ 1: { ...at(100), solid: 3 } })), [], [], [])
    state.feedFrame(frame(32, entities({ 1: { solid: 0 } })), [], [], [])
    state.feedFrame(frame(33, entities({ 1: { solid: 3 } })), [], [], [])
    assert.equal(state.corpses[1], undefined)
  } finally {
    await server.close()
  }
})
