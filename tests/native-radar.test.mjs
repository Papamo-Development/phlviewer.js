import assert from 'node:assert/strict'
import { test } from 'node:test'
import { drawNativeRadar, radarMark, worldToRadar } from '../src/reel/native-radar.ts'

const viewer = { x: 100, y: 200, z: 300 }

const assertPosition = (actual, expected) => {
  for (const axis of ['x', 'y', 'z']) {
    assert.ok(Math.abs(actual[axis] - expected[axis]) < 1e-6, `${axis}: ${actual[axis]} vs ${expected[axis]}`)
  }
}

test('positions use a forward-up radar with 32 world units per pixel', () => {
  assertPosition(worldToRadar(viewer, 0, { x: 420, y: 200, z: 500 }, 64), { x: 0, y: -10, z: -200 })
  assertPosition(worldToRadar(viewer, 0, { x: 100, y: -120, z: 250 }, 64), { x: 10, y: 0, z: 50 })
  assertPosition(worldToRadar(viewer, 0, viewer, 64), { x: 0, y: 0, z: 0 })
})

test('yaw rotates the radar and distance clamps along the object bearing', () => {
  assertPosition(worldToRadar(viewer, 90, { x: 420, y: 200, z: 300 }, 64), { x: 10, y: 0, z: 0 })
  assertPosition(worldToRadar(viewer, 90, { x: 100, y: 520, z: 300 }, 64), { x: 0, y: -10, z: 0 })
  assertPosition(worldToRadar(viewer, 0, { x: 3300, y: -3000, z: 300 }, 64), {
    x: 64 / Math.SQRT2,
    y: -64 / Math.SQRT2,
    z: 0
  })
})

test('objects at least 128 units higher or lower get a height mark', () => {
  assert.equal(radarMark(-129), 'above')
  assert.equal(radarMark(-128), 'above')
  assert.equal(radarMark(-127.999), 'dot')
  assert.equal(radarMark(0), 'dot')
  assert.equal(radarMark(127.999), 'dot')
  assert.equal(radarMark(128), 'below')
  assert.equal(radarMark(129), 'below')
})

const sprite = { width: 128, height: 128, image: {} }
const bomb = { x: 420, y: 200, z: 300, planted: false }

const renderRadar = (data, scale = 1) => {
  const operations = []
  const context = {
    save() { operations.push(['save']) },
    restore() { operations.push(['restore']) },
    drawImage(...args) { operations.push(['image', this.imageSmoothingEnabled, ...args]) },
    fillRect(...args) { operations.push(['mark', this.globalCompositeOperation, this.fillStyle, ...args]) }
  }
  drawNativeRadar(context, scale, sprite, { viewer, viewYaw: 0, viewerTeam: 'terrorist', teammates: [], ...data })
  return operations
}

const marks = (data) => renderRadar(data).filter(([operation]) => operation === 'mark')

test('bomb starts visible and toggles just after each half-second deadline', () => {
  const samples = [
    [-0.01, false], [0, true], [0.01, false], [0.5, false],
    [0.51, true], [1, true], [1.01, false], [1.51, true], [0.25, false]
  ]
  for (const [time, visible] of samples) {
    assert.equal(marks({ bomb, time }).length > 0, visible, `bomb at ${time} seconds`)
  }
  assert.deepEqual(marks({ bomb, time: 1, viewerTeam: 'ct' }), [])
  assert.deepEqual(marks({ bomb: null, time: 1 }), [])
  // A planted bomb is the game's cross: five 2×2 squares.
  assert.deepEqual(marks({ bomb: { ...bomb, planted: true }, time: 1 }).map(([, , , , , w, h]) => [w, h]), [
    [2, 2], [2, 2], [2, 2], [2, 2], [2, 2]
  ])
})

test('the radar and its marks are added to the picture, on whole pixels at a fractional HUD scale', () => {
  const teammates = [
    { ...viewer, alive: true },
    { ...viewer, x: 200, z: 450, alive: true, carriesBomb: true },
    { ...viewer, x: 300, z: 150, alive: true, vip: true },
    { ...viewer, alive: false }
  ]
  const operations = renderRadar({ teammates, time: 0 }, 0.9)
  assert.deepEqual(operations[0], ['save'])
  assert.deepEqual(operations[1], ['image', true, sprite.image, 0, 0, 115, 115])
  assert.deepEqual(operations.at(-1), ['restore'])
  const drawn = operations.slice(2, -1)
  // A dot for the teammate on this level, a T for the one above and an upside down T for the one below.
  const red = 'rgb(255, 16, 16)'
  assert.deepEqual(drawn.map(([, , color]) => color), ['#fff', red, red, red, red])
  assert.ok(drawn.every(([, composite, , ...rect]) => composite === 'lighter' && rect.every(Number.isInteger)))
})
