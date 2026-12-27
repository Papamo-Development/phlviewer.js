import assert from 'node:assert/strict'
import test from 'node:test'
import { BulletPaths } from '../src/reel/bullet-path.ts'

const player = (pitch = 0, yaw = 0) => ({
  entityIndex: 1,
  alive: true,
  entity: { solid: 3, usehull: 0 },
  // A recording holds a third of the view pitch, upside down.
  transform: { origin: [100, 200, 36], angles: [pitch / -3, yaw, 0] }
})
const sample = (weapon, args, { time = 10, pitch, yaw } = {}) => ({
  time,
  players: [player(pitch, yaw)],
  shots: [{ entityIndex: 1, weapon, args }]
})
const near = (actual, expected) =>
  actual.forEach((value, axis) => assert.ok(Math.abs(value - expected[axis]) < 0.002, `${actual} is not ${expected}`))

test('a bullet leaves the eyes along the aim, with the spread the shot had', () => {
  const [straight] = new BulletPaths().of(sample('deagle', {}))
  near(straight.direction, [1, 0, 0])
  assert.deepEqual(straight.from.slice(0, 2), [100, 200])
  assert.ok(straight.from[2] > 36)
  near(new BulletPaths().of(sample('ak47', { fparam1: 0.05, fparam2: 0.02 }))[0].direction, [0.9985, -0.0499, 0.02])
  near(new BulletPaths().of(sample('scout', { fparam1: -50, fparam2: 0 }))[0].direction, [0.9988, 0.0499, 0])
})

test('recoil lifts the shot, and one sent in the wrong unit is rebuilt from the burst', () => {
  near(new BulletPaths().of(sample('ak47', { iparam1: -300, iparam2: 100 }))[0].direction, [0.9985, 0.0174, 0.0523])
  const paths = new BulletPaths()
  let last
  for (let shot = 0; shot < 10; shot++) {
    last = paths.of(sample('ak47', { iparam1: -4095.99, iparam2: 4095.99 }, { time: 10 + shot * 0.1 }))[0].direction
  }
  assert.ok(last[2] > 0.03 && last[2] < 0.11, `up ${last[2]}`)
  assert.ok(last[1] > 0 && last[1] < 0.04, `side ${last[1]}`)
  // After a pause the gun is steady again.
  near(paths.of(sample('ak47', { iparam1: -4095.99 }, { time: 20 }))[0].direction, [1, 0, 0])
})

test('a shotgun leaves one hole a pellet, inside its cone', () => {
  const pellets = new BulletPaths().of(sample('m3', {}))
  assert.equal(pellets.length, 9)
  for (const { direction } of pellets) assert.ok(Math.hypot(direction[1], direction[2]) < 0.1)
})
