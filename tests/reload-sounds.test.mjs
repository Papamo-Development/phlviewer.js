import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ReloadTracker, reloadSounds } from '../src/reel/reload-sounds.ts'

const LABELS = ['ref_aim_ak47', 'ref_reload_ak47', 'crouch_reload_ak47', 'ref_reload_shotgun']
const label = (sequence) => LABELS[sequence]
const sound = (frame, options) => ({ event: 5004, frame, options })
const AK = [
  { label: 'idle1', fps: 30, frameCount: 30, events: [] },
  { label: 'reload', fps: 10, frameCount: 30, events: [sound(5, 'weapons/ak47_clipout.wav'), sound(20, 'weapons/ak47_clipin.wav')] }
]
const M3 = [
  { label: 'insert', fps: 65, frameCount: 28, events: [sound(0, 'weapons/m3_insertshell.wav')] },
  { label: 'after_reload', fps: 38, frameCount: 34, events: [sound(0, 'weapons/m3_pump.wav')] },
  { label: 'start_reload', fps: 30, frameCount: 16, events: [] }
]

/** Steps of half a second: each entry is the followed player's state, or null when out of view. */
const run = (steps, { listener = 1, distance = 0, view = AK } = {}) => {
  const tracker = new ReloadTracker()
  steps.forEach((step, index) => {
    const player = step && {
      entityIndex: 1, alive: true, modelPath: 'models/player/gign/gign.mdl', weaponModel: 'models/p_ak47.mdl', origin: [distance, 0, 0], ...step
    }
    const ear = { entityIndex: 2, alive: true, modelPath: 'x', weaponModel: 'y', sequence: 0, origin: [0, 0, 0] }
    tracker.add(index / 2, player ? [player, ear] : [ear], step?.shot ? [1] : [], listener)
  })
  return tracker.holds.flatMap((hold) => reloadSounds(hold, label, view)).map(({ time, name, volume }) => [time, name.replace('weapons/', ''), volume])
}
const aim = { sequence: 0 }
const reload = { sequence: 1 }
const FULL = [[1, 'ak47_clipout.wav', 1], [2.5, 'ak47_clipin.wav', 1]]

test('an own reload plays the sounds of the first-person animation', () => {
  assert.deepEqual(run([aim, reload, reload, reload, reload, reload, aim]), FULL)
})

test('crouching mid-reload does not start the sounds again', () => {
  assert.deepEqual(run([aim, reload, reload, { sequence: 2 }, { sequence: 2 }, reload, aim]), FULL)
})

test('a shot, another weapon or death stops the sounds still to come', () => {
  const start = [aim, reload, reload]
  for (const end of [{ sequence: 0, shot: true }, { sequence: 0, weaponModel: 'models/p_knife.mdl' }, { sequence: 0, alive: false }]) {
    assert.deepEqual(run([...start, end, aim, aim, aim]), [FULL[0]])
  }
})

test('a weapon model cleared for a moment does not stop the reload', () => {
  assert.deepEqual(run([aim, reload, { sequence: 1, weaponModel: null }, reload, reload, reload, aim]), FULL)
})

test('a reload already running when the player comes into view is left out', () => {
  assert.deepEqual(run([null, reload, reload, reload, reload, reload, aim]), [])
})

test('a reload nearby is one quiet sound, and none past 512 units', () => {
  assert.deepEqual(run([aim, reload, reload, aim], { listener: 2, distance: 128 }), [[0.5, 'generic_reload.wav', 0.75]])
  assert.deepEqual(run([aim, reload, reload, aim], { listener: 2, distance: 600 }), [])
  assert.deepEqual(run([aim, { sequence: 3 }, aim], { listener: 2, distance: 128 }), [])
})

test('the M3 loads shells while the body moves, then pumps', () => {
  const shells = run([aim, { sequence: 3 }, { sequence: 3 }, { sequence: 3 }, aim, aim, aim], { view: M3 })
  assert.deepEqual(shells.map(([time, name]) => [Number(time.toFixed(2)), name]), [
    [1.05, 'm3_insertshell.wav'], [1.5, 'm3_insertshell.wav'], [1.95, 'm3_insertshell.wav'], [2.4, 'm3_pump.wav']
  ])
})
