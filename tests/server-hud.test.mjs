import assert from 'node:assert/strict'
import { test } from 'node:test'
import { demoTimeOfServerTime, parseServerHudLog, serverArmor, serverHudOverrides } from '../src/reel/server-hud.ts'

const clock = [
  { mapIndex: 0, demoTime: 0, serverTime: 60 },
  { mapIndex: 0, demoTime: 10, serverTime: 69 },
  { mapIndex: 0, demoTime: 20, serverTime: 78 }
]

test('server times map onto the demo even as the clocks drift', () => {
  assert.equal(demoTimeOfServerTime(clock, 60), 0)
  assert.equal(demoTimeOfServerTime(clock, 73.5), 15)
  assert.equal(demoTimeOfServerTime(clock, 30), null)
})

test('the log skips lines that do not parse', () => {
  const rows = parseServerHudLog('62\t3\t800\t0\t0\nnot a row\n64\t3\t150\t100\t1\r\n65\t40\t1\t1\t0\n')
  assert.deepEqual(rows, [
    { time: 62, slot: 3, money: 800, armor: 0, helmet: false, assists: null },
    { time: 64, slot: 3, money: 150, armor: 100, helmet: true, assists: null }
  ])
})

test('the HUD shows the last values logged before each moment', () => {
  const rows = parseServerHudLog('62\t3\t800\t0\t0\n64\t3\t150\t100\t1\n64\t4\t9000\t50\t0\n69\t3\t150\t0\t1\n')
  const hud = serverHudOverrides(rows, clock, 3)
  assert.equal(hud(0), null)
  assert.deepEqual(hud(3), { money: 800, armor: 0, helmet: false })
  assert.deepEqual(hud(6), { money: 150, armor: 100, helmet: true })
  // A helmet without armor left shows as no armor, as in the game.
  assert.deepEqual(hud(12), { money: 150, armor: 0, helmet: false })
  assert.equal(serverHudOverrides(rows, clock, 9), null)
})

test('assists come from the sixth column and are absent in older logs', async () => {
  const { parseServerHudLog, serverAssists } = await import('../src/reel/server-hud.ts')
  const clock = [
    { demoTime: 0, serverTime: 100, mapIndex: 0 },
    { demoTime: 100, serverTime: 200, mapIndex: 0 }
  ]
  const old = parseServerHudLog('110.000\t1\t800\t0\t0\n')
  assert.equal(old[0].assists, null)
  assert.equal(serverAssists(old, clock), null)
  const rows = parseServerHudLog('110.000\t1\t800\t0\t0\t0\n150.000\t1\t1100\t0\t0\t1\n160.000\t2\t800\t100\t1\t2\n')
  const at = serverAssists(rows, clock)
  assert.deepEqual([...at(5)], [])
  assert.deepEqual([...at(55)], [[1, 1]])
  assert.deepEqual([...at(90)], [[1, 1], [2, 2]])
})

test('observer armor follows each slot through damage and backward seeks without inventing values', () => {
  const rows = parseServerHudLog('62\t3\t800\t100\t1\n64\t4\t800\t50\t0\n69\t3\t800\t0\t0\n')
  const at = serverArmor(rows, clock)
  assert.deepEqual([...at(0)], [])
  assert.deepEqual([...at(6)], [[3, 100], [4, 50]])
  assert.deepEqual([...at(12)], [[3, 0], [4, 50]])
  assert.deepEqual([...at(3)], [[3, 100]])
  assert.equal(at(6).has(9), false)
  assert.equal(serverArmor([], clock), null)
  assert.equal(serverArmor(rows, []), null)
})
