import type { Bsp } from '../Bsp.ts'

/** Size of a lookup cell in map units. */
const CELL = 128
/** GoldSrc looks this far below a model for the surface that lights it. */
const REACH = 2048

type Floor = { points: Float32Array }

/**
 * Light of the world surface under a point, 0 to 1 per channel averaged, or
 * null over nothing. GoldSrc lights a model this way (R_LightPoint): it goes
 * straight down from the model's origin, the eye for a view model, to the
 * first lit surface and takes that spot of the lightmap. So a player standing
 * in shadow holds a dark weapon.
 */
export type LightPoint = (x: number, y: number, z: number) => number | null

export const buildLightPoint = (bsp: Bsp): LightPoint => {
  const world = bsp.models[0]
  const { data, width, height } = bsp.lightmap
  const cells = new Map<number, Floor[]>()
  const key = (cx: number, cy: number): number => (cx + 32768) * 65536 + (cy + 32768)
  for (const face of world?.faces ?? []) {
    if (!face.hasLightmap) continue
    const buffer = face.buffer
    // Each triangle is three vertices of position (3), texture uv (2) and lightmap uv (2).
    for (let offset = 0; offset + 21 <= buffer.length; offset += 21) {
      const p = buffer.subarray(offset, offset + 21)
      // The triangle's area seen from above; a wall has none and cannot be under anything.
      const area = (p[7] - p[0]) * (p[15] - p[1]) - (p[14] - p[0]) * (p[8] - p[1])
      if (Math.abs(area) < 1e-3) continue
      const floor = { points: p }
      const minX = Math.floor(Math.min(p[0], p[7], p[14]) / CELL)
      const maxX = Math.floor(Math.max(p[0], p[7], p[14]) / CELL)
      const minY = Math.floor(Math.min(p[1], p[8], p[15]) / CELL)
      const maxY = Math.floor(Math.max(p[1], p[8], p[15]) / CELL)
      for (let cx = minX; cx <= maxX; cx++) {
        for (let cy = minY; cy <= maxY; cy++) {
          const id = key(cx, cy)
          const list = cells.get(id)
          if (list) list.push(floor)
          else cells.set(id, [floor])
        }
      }
    }
  }

  const texel = (u: number, v: number): number => {
    const x = Math.min(width - 1, Math.max(0, Math.round(u * width - 0.5)))
    const y = Math.min(height - 1, Math.max(0, Math.round(v * height - 0.5)))
    const at = (y * width + x) * 4
    return (data[at] + data[at + 1] + data[at + 2]) / 765
  }

  return (x, y, z) => {
    const list = cells.get(key(Math.floor(x / CELL), Math.floor(y / CELL)))
    if (!list) return null
    let nearest = Infinity
    let light: number | null = null
    for (const { points: p } of list) {
      const area = (p[7] - p[0]) * (p[15] - p[1]) - (p[14] - p[0]) * (p[8] - p[1])
      const b = ((x - p[0]) * (p[15] - p[1]) - (p[14] - p[0]) * (y - p[1])) / area
      const c = ((p[7] - p[0]) * (y - p[1]) - (x - p[0]) * (p[8] - p[1])) / area
      const a = 1 - b - c
      if (a < 0 || b < 0 || c < 0) continue
      const drop = z - (a * p[2] + b * p[9] + c * p[16])
      if (drop < 0 || drop > REACH || drop >= nearest) continue
      nearest = drop
      light = texel(a * p[5] + b * p[12] + c * p[19], a * p[6] + b * p[13] + c * p[20])
    }
    return light
  }
}
