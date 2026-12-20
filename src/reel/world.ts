import * as THREE from 'three'
import { BspParser } from '../Parsers/BspParser.ts'
import { Wad } from '../Parsers/Wad.ts'
import type { Bsp, BspTexture } from '../Bsp.ts'

/** Textures that only carry tool meaning (clip brushes, triggers, sky) and are never drawn. */
const INVISIBLE_TEXTURES = new Set([
  'aaatrigger',
  'clip',
  'null',
  'hint',
  'nodraw',
  'invisible',
  'skip',
  'trigger',
  'sky',
  'fog',
  'origin',
  'bevel'
])

const WORLD_VERTEX = `
attribute vec2 lightUv;
varying vec2 vUv;
varying vec2 vLightUv;
void main() {
  vUv = uv;
  vLightUv = lightUv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

// GoldSrc multiplies the diffuse texture by the baked lightmap. Textures whose
// names start with '{' use palette index 255 as a transparent hole.
const WORLD_FRAGMENT = `
uniform sampler2D diffuse;
uniform sampler2D lightmap;
uniform float opacity;
uniform bool alphaTest;
uniform float brightness;
varying vec2 vUv;
varying vec2 vLightUv;
void main() {
  vec4 color = texture2D(diffuse, vUv);
  if (alphaTest && color.a < 0.5) discard;
  vec3 light = texture2D(lightmap, vLightUv).rgb * brightness;
  gl_FragColor = vec4(color.rgb * light, color.a * opacity);
}`

/** Brightness applied on top of the raw lightmap, close to GoldSrc's default gamma look. */
export const WORLD_BRIGHTNESS = 1.6

export type WorldBuildResult = {
  group: THREE.Group
  bsp: Bsp
  missingTextures: string[]
}

const textureFromData = (texture: { width: number; height: number; data: Uint8Array }) => {
  const result = new THREE.DataTexture(
    texture.data,
    texture.width,
    texture.height,
    THREE.RGBAFormat
  )
  result.wrapS = THREE.RepeatWrapping
  result.wrapT = THREE.RepeatWrapping
  result.magFilter = THREE.LinearFilter
  result.minFilter = THREE.LinearMipmapLinearFilter
  result.generateMipmaps = true
  result.needsUpdate = true
  return result
}

/** Fills textures stored outside the BSP from the map's WAD files. */
const resolveExternalTextures = (bsp: Bsp, wads: ArrayBuffer[]): string[] => {
  const byName = new Map<string, { width: number; height: number; data: Uint8Array }>()
  for (const buffer of wads) {
    let entries: any[]
    try {
      entries = Wad.parse(buffer).entries as any[]
    } catch (error) {
      console.warn('[reel] skipping unreadable WAD', error)
      continue
    }
    for (const entry of entries) {
      if (entry.type === 'texture') byName.set(String(entry.name).toLowerCase(), entry)
    }
  }
  const missing: string[] = []
  for (const texture of bsp.textures as BspTexture[]) {
    if (!texture.isExternal) continue
    const found = byName.get(texture.name.toLowerCase())
    if (found) {
      texture.width = found.width
      texture.height = found.height
      texture.data = found.data
    } else missing.push(texture.name)
  }
  return missing
}

/** Brush entities that are not drawn in game. */
const isHiddenBrushEntity = (entity: any): boolean =>
  /^(?:trigger_|func_buyzone|func_bomb_target|func_hostage_rescue|func_escapezone|func_vip_safetyzone|func_ladder|env_bubbles|func_mortar_field)/.test(
    String(entity.classname ?? '')
  ) ||
  // Render modes 1-5 with zero amount are invisible brushes.
  (Number(entity.rendermode) > 0 && Number(entity.renderamt) === 0)

const brushOpacity = (entity: any): number => {
  const mode = Number(entity?.rendermode ?? 0)
  // Texture (2) and additive (5) modes are translucent by renderamt.
  return mode === 2 || mode === 5 ? Math.max(0, Math.min(1, Number(entity.renderamt) / 255)) : 1
}

/**
 * Builds the static world: brush model 0 plus every visible brush entity at
 * its spawn position. Doors and other moving brushes stay where the map puts them.
 */
export const buildWorld = (bsp: Bsp, wads: ArrayBuffer[]): WorldBuildResult => {
  const missingTextures = resolveExternalTextures(bsp, wads)

  const lightmap = new THREE.DataTexture(
    bsp.lightmap.data,
    bsp.lightmap.width,
    bsp.lightmap.height,
    THREE.RGBAFormat
  )
  lightmap.magFilter = THREE.LinearFilter
  lightmap.minFilter = THREE.LinearFilter
  lightmap.generateMipmaps = false
  lightmap.needsUpdate = true

  const diffuseCache = new Map<number, THREE.Texture>()
  const diffuseFor = (index: number): THREE.Texture | null => {
    const texture = bsp.textures[index]
    if (!texture?.data?.length || texture.data.length !== texture.width * texture.height * 4) {
      return null
    }
    let cached = diffuseCache.get(index)
    if (!cached) {
      cached = textureFromData(texture)
      diffuseCache.set(index, cached)
    }
    return cached
  }

  const modelEntities = new Map<number, any>()
  for (const entity of bsp.entities as any[]) {
    const match = /^\*(\d+)$/.exec(String(entity.model ?? ''))
    if (match) modelEntities.set(Number(match[1]), entity)
  }

  const group = new THREE.Group()
  bsp.models.forEach((model, modelIndex) => {
    const entity = modelEntities.get(modelIndex)
    if (modelIndex > 0 && (!entity || isHiddenBrushEntity(entity))) return
    const opacity = modelIndex === 0 ? 1 : brushOpacity(entity)

    const facesByTexture = new Map<number, Float32Array[]>()
    for (const face of model.faces) {
      const texture = bsp.textures[face.textureIndex]
      if (!texture || INVISIBLE_TEXTURES.has(texture.name.toLowerCase())) continue
      if (texture.name.toLowerCase().startsWith('sky')) continue
      const list = facesByTexture.get(face.textureIndex) ?? []
      list.push(face.buffer)
      facesByTexture.set(face.textureIndex, list)
    }

    const modelGroup = new THREE.Group()
    for (const [textureIndex, buffers] of facesByTexture) {
      const diffuse = diffuseFor(textureIndex)
      if (!diffuse) continue
      const length = buffers.reduce((sum, buffer) => sum + buffer.length, 0)
      const interleaved = new Float32Array(length)
      let offset = 0
      for (const buffer of buffers) {
        interleaved.set(buffer, offset)
        offset += buffer.length
      }
      // Each vertex is position (3), texture uv (2) and lightmap uv (2).
      const data = new THREE.InterleavedBuffer(interleaved, 7)
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.InterleavedBufferAttribute(data, 3, 0))
      geometry.setAttribute('uv', new THREE.InterleavedBufferAttribute(data, 2, 3))
      geometry.setAttribute('lightUv', new THREE.InterleavedBufferAttribute(data, 2, 5))

      const name = bsp.textures[textureIndex].name
      const material = new THREE.ShaderMaterial({
        vertexShader: WORLD_VERTEX,
        fragmentShader: WORLD_FRAGMENT,
        uniforms: {
          diffuse: { value: diffuse },
          lightmap: { value: lightmap },
          opacity: { value: opacity },
          alphaTest: { value: name.startsWith('{') },
          brightness: { value: WORLD_BRIGHTNESS }
        },
        transparent: opacity < 1,
        depthWrite: opacity >= 1,
        side: THREE.DoubleSide
      })
      modelGroup.add(new THREE.Mesh(geometry, material))
    }

    // Face vertices are stored relative to the model centre; brush entities
    // with an explicit origin are moved by it as well.
    const origin = entity?.origin ?? [0, 0, 0]
    modelGroup.position.set(
      model.origin[0] + Number(origin[0] ?? 0),
      model.origin[1] + Number(origin[1] ?? 0),
      model.origin[2] + Number(origin[2] ?? 0)
    )
    group.add(modelGroup)
  })

  return { group, bsp, missingTextures }
}

export const parseMap = (name: string, buffer: ArrayBuffer): Bsp => BspParser.parse(name, buffer) as Bsp

/** WAD file names the map asks for, from its worldspawn entity. */
export const mapWadNames = (bsp: Bsp): string[] => (bsp.entities[0]?.wad as string[] | undefined) ?? []
