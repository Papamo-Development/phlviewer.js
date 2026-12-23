import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildLightPoint } from '../src/reel/light-point.ts'

// A 2x1 lightmap: a dark texel on the left, a bright one on the right.
const lightmap = { width: 2, height: 1, data: new Uint8Array([30, 30, 30, 255, 240, 240, 240, 255]) }
// position (3), texture uv (2), lightmap uv (2) per vertex.
const triangle = (z, u, points) => new Float32Array(points.flatMap(([x, y]) => [x, y, z, 0, 0, u, 0.5]))
const square = (z, u, x0) => [
  triangle(z, u, [[x0, 0], [x0 + 100, 0], [x0 + 100, 100]]),
  triangle(z, u, [[x0, 0], [x0 + 100, 100], [x0, 100]])
]
const face = (buffer, hasLightmap = true) => ({ buffer, textureIndex: 0, hasLightmap })
const wall = new Float32Array([50, 0, 0, 0, 0, 0.75, 0.5, 50, 100, 0, 0, 0, 0.75, 0.5, 50, 100, 200, 0, 0, 0.75, 0.5])
const bsp = {
  models: [{
    origin: [0, 0, 0],
    faces: [
      ...square(0, 0.25, 0).map((buffer) => face(buffer)),
      ...square(0, 0.75, 100).map((buffer) => face(buffer)),
      // A bright ledge above the dark floor.
      ...square(64, 0.75, 0).map((buffer) => face(buffer)),
      face(wall),
      ...square(-50, 0.75, 300).map((buffer) => face(buffer, false))
    ]
  }],
  lightmap
}
const light = buildLightPoint(bsp)
const near = (value, wanted) => assert.ok(Math.abs(value - wanted) < 0.01, `${value} is not ${wanted}`)

test('a point takes the light of the floor straight below it', () => {
  near(light(150, 50, 40), 240 / 255)
  near(light(50, 50, 40), 30 / 255)
})

test('the nearest surface below wins, and one above is ignored', () => {
  near(light(50, 50, 100), 240 / 255)
  near(light(50, 50, 63), 30 / 255)
})

test('nothing below, or only an unlit surface, gives no light', () => {
  assert.equal(light(1000, 1000, 40), null)
  assert.equal(light(50, 50, -10), null)
  assert.equal(light(350, 50, 40), null)
})
