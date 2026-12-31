import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'vite'

const textMsg = (destination, ...strings) => ({
  type: 64,
  data: { name: 'TextMsg', payload: Uint8Array.from([destination, ...strings.flatMap((s) => [...Buffer.from(s), 0])]) }
})
const frame = (time, ...data) => ({
  type: 0,
  time,
  data,
  camera: { position: [0, 0, 0], orientation: [0, 0, 0] }
})

test('chat lines the server writes show in the replay chat, then expire', async () => {
  const server = await createServer({ configFile: false, logLevel: 'error', server: { middlewareMode: true, watch: null }, optimizeDeps: { noDiscovery: true } })
  try {
    const { ReplayState } = await server.ssrLoadModule('/src/Replay/ReplayState.ts')
    const state = new ReplayState()
    const line = '[1.6C] 3/5 players voted to start.'
    state.feedFrame(frame(10, textMsg(3, line)))
    assert.deepEqual(
      state.chatMessages.map(({ text, senderName, senderTeam }) => [text, senderName, senderTeam]),
      [[line, '', null]]
    )
    state.feedFrame(frame(16, textMsg(3, 'second')))
    assert.deepEqual(state.chatMessages.map(({ text }) => text), ['second'])
  } finally {
    await server.close()
  }
})
