import * as THREE from 'three'
import { Tga } from '../Parsers/Tga.ts'

export const SKY_SIDES = ['up', 'dn', 'ft', 'bk', 'lf', 'rt'] as const
export type SkySide = (typeof SKY_SIDES)[number]

/**
 * Corners of each sky face (GoldSrc axes, z up) with the texture position of
 * each corner, where t = 0 is the image's top row. The layout matches the
 * upstream hlviewer SkyScene, which draws GoldSrc skies the way the game does.
 */
const FACES: Record<SkySide, [number, number, number, number, number][]> = {
  up: [[-1, -1, 1, 1, 0], [1, -1, 1, 1, 1], [1, 1, 1, 0, 1], [-1, 1, 1, 0, 0]],
  dn: [[-1, -1, -1, 1, 1], [-1, 1, -1, 0, 1], [1, 1, -1, 0, 0], [1, -1, -1, 1, 0]],
  bk: [[-1, 1, -1, 0, 1], [-1, 1, 1, 0, 0], [1, 1, 1, 1, 0], [1, 1, -1, 1, 1]],
  ft: [[-1, -1, -1, 1, 1], [1, -1, -1, 0, 1], [1, -1, 1, 0, 0], [-1, -1, 1, 1, 0]],
  rt: [[1, -1, -1, 1, 1], [1, 1, -1, 0, 1], [1, 1, 1, 0, 0], [1, -1, 1, 1, 0]],
  lf: [[-1, -1, -1, 0, 1], [-1, -1, 1, 0, 0], [-1, 1, 1, 1, 0], [-1, 1, -1, 1, 1]]
}

const SKY_VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const SKY_FRAGMENT = `
uniform sampler2D map;
varying vec2 vUv;
void main() {
  gl_FragColor = vec4(texture2D(map, vUv).rgb, 1.0);
}`

/** Sky image paths for a sky name, such as `gfx/env/desertup.tga`. */
export const skyImagePaths = (skyName: string): Record<SkySide, string> =>
  Object.fromEntries(SKY_SIDES.map((side) => [side, `gfx/env/${skyName}${side}.tga`])) as Record<SkySide, string>

/**
 * Builds a sky box around the origin from whichever side images loaded.
 * Draw it with a camera at the origin that shares the view's rotation.
 */
export const buildSky = (images: Partial<Record<SkySide, ArrayBuffer | null>>): THREE.Group | null => {
  const group = new THREE.Group()
  for (const side of SKY_SIDES) {
    const buffer = images[side]
    if (!buffer) continue
    let image: Tga
    try {
      image = Tga.parse(buffer, side)
    } catch (error) {
      console.warn('[reel] unreadable sky image', side, error)
      continue
    }
    const texture = new THREE.DataTexture(image.data, image.width, image.height, THREE.RGBAFormat)
    texture.magFilter = THREE.LinearFilter
    texture.minFilter = THREE.LinearFilter
    texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping
    texture.needsUpdate = true

    const corners = FACES[side]
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners.flatMap(([x, y, z]) => [x * 10, y * 10, z * 10]), 3))
    // Inset by half a texel so face edges do not sample the opposite border.
    const inset = (value: number, size: number) => 0.5 / size + value * (1 - 1 / size)
    geometry.setAttribute(
      'uv',
      new THREE.Float32BufferAttribute(corners.flatMap(([, , , s, t]) => [inset(s, image.width), inset(t, image.height)]), 2)
    )
    geometry.setIndex([0, 1, 2, 0, 2, 3])
    const material = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      uniforms: { map: { value: texture } },
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false
    })
    group.add(new THREE.Mesh(geometry, material))
  }
  return group.children.length ? group : null
}
