import * as THREE from 'three'
import type { HudContext } from './reel-hud.ts'

/**
 * A top-down picture of the map made from its own floors, so a radar works
 * for every map without an overview image. North (+Y) is up, east (+X) right.
 */
export type Radar = {
  image: HTMLCanvasElement | OffscreenCanvas
  /** World coordinates of the picture's left and top edges. */
  left: number
  top: number
  /** Pixels per world unit. */
  scale: number
  size: number
}

export type RadarDot = { x: number; y: number; yaw: number; color: string; followed: boolean }

const SIZE = 512
const MARGIN = 12

/** Draws every walkable-looking face of the map group (faces that point up). */
export const buildRadar = (map: THREE.Object3D): Radar | null => {
  map.updateMatrixWorld(true)
  const floors: number[] = []
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const normal = new THREE.Vector3()
  map.traverse((child) => {
    const mesh = child as THREE.Mesh
    const position = mesh.isMesh ? mesh.geometry.getAttribute('position') : null
    if (!position || mesh.geometry.index) return
    for (let index = 0; index + 2 < position.count; index += 3) {
      a.fromBufferAttribute(position, index).applyMatrix4(mesh.matrixWorld)
      b.fromBufferAttribute(position, index + 1).applyMatrix4(mesh.matrixWorld)
      c.fromBufferAttribute(position, index + 2).applyMatrix4(mesh.matrixWorld)
      normal.subVectors(b, a).cross(c.clone().sub(a))
      const length = normal.length()
      // Either winding: only how flat the face lies matters here.
      if (length < 1e-3 || Math.abs(normal.z) / length < 0.7) continue
      floors.push(a.x, a.y, b.x, b.y, c.x, c.y)
    }
  })
  if (!floors.length) return null
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (let index = 0; index < floors.length; index += 2) {
    minX = Math.min(minX, floors[index])
    maxX = Math.max(maxX, floors[index])
    minY = Math.min(minY, floors[index + 1])
    maxY = Math.max(maxY, floors[index + 1])
  }
  const span = Math.max(maxX - minX, maxY - minY, 1)
  const scale = (SIZE - MARGIN * 2) / span
  // Centre the shorter side.
  const left = (minX + maxX) / 2 - SIZE / 2 / scale
  const top = (minY + maxY) / 2 + SIZE / 2 / scale
  const image =
    typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(SIZE, SIZE)
      : Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE })
  const context = image.getContext('2d') as HudContext
  context.fillStyle = 'rgba(214, 219, 228, 0.34)'
  for (let index = 0; index < floors.length; index += 6) {
    context.beginPath()
    context.moveTo((floors[index] - left) * scale, (top - floors[index + 1]) * scale)
    context.lineTo((floors[index + 2] - left) * scale, (top - floors[index + 3]) * scale)
    context.lineTo((floors[index + 4] - left) * scale, (top - floors[index + 5]) * scale)
    context.fill()
  }
  return { image, left, top, scale, size: SIZE }
}

/** Draws the radar in a square at (x, y) with a dot and a facing tick per player. */
export const drawRadar = (
  context: HudContext,
  x: number,
  y: number,
  side: number,
  radar: Radar | null,
  dots: readonly RadarDot[],
  unit: number
): void => {
  context.save()
  context.fillStyle = 'rgba(12, 14, 18, 0.72)'
  context.fillRect(x, y, side, side)
  if (radar) {
    context.drawImage(radar.image, x, y, side, side)
    const ratio = side / radar.size
    context.beginPath()
    context.rect(x, y, side, side)
    context.clip()
    for (const dot of [...dots].sort((first, second) => Number(first.followed) - Number(second.followed))) {
      const px = x + (dot.x - radar.left) * radar.scale * ratio
      const py = y + (radar.top - dot.y) * radar.scale * ratio
      const radius = (dot.followed ? 5.5 : 4.5) * unit
      const angle = (dot.yaw * Math.PI) / 180
      context.strokeStyle = dot.color
      context.lineWidth = 2 * unit
      context.beginPath()
      context.moveTo(px, py)
      context.lineTo(px + Math.cos(angle) * radius * 2.2, py - Math.sin(angle) * radius * 2.2)
      context.stroke()
      context.fillStyle = dot.color
      context.beginPath()
      context.arc(px, py, radius, 0, Math.PI * 2)
      context.fill()
      context.strokeStyle = dot.followed ? '#ffffff' : 'rgba(0, 0, 0, 0.7)'
      context.lineWidth = (dot.followed ? 2 : 1) * unit
      context.stroke()
    }
  }
  context.restore()
}
