import * as THREE from 'three'
import { Sprite } from '../Parsers/Sprite.ts'
import type { WorldEffect } from '../Replay/ReplayState.ts'
import { glowLifetime, glowStrength } from './effect-rules.ts'
import { type Blinding, type FlashView, blindingFor, blindnessAt, whiteoutAt } from './flash-blinding.ts'

// CS 1.6's smoke grenade cloud: the client spreads puffs of this sprite over
// about 18 seconds. Some servers ship their own; the stock one is the fallback.
const SMOKE_PUFF_SPRITES = ['sprites/gas_puff_01.spr', 'sprites/steam1.spr']
const SMOKE_PUFFS = 60
const SMOKE_GROW = 1.5
const SMOKE_HOLD = 16
const SMOKE_FADE = 2.5
const SMOKE_RADIUS = 150
const SMOKE_HEIGHT = 120
const SMOKE_PUFF_SIZE = 190

const BLOOD_SPRAY_TIME = 0.25
const BLOOD_DROP_LIFE = 0.9
const BLOOD_GRAVITY = 800
const BLOOD_MIN_SCALE = 0.3
const BLOOD_MAX_DROPS = 12
/** The game palette's blood colours: 247 is the red players bleed, 195 the yellow of aliens. */
const bloodColor = (index: number): THREE.Color => new THREE.Color(index === 195 ? 0xb4a93c : 0xa00d0d)

const FLASH_GLOW_TIME = 0.45
const FLASH_GLOW_SIZE = 420

type Frames = { textures: THREE.Texture[]; size: number }

const effectKey = (effect: WorldEffect): string => `${effect.kind}:${effect.time}:${effect.position.join(',')}`

type Active = {
  key: string
  effect: WorldEffect
  objects: THREE.Sprite[]
  /** Materials shared with other effects, so not disposed with this one. */
  shared?: boolean
  lifetime: number
  update: (age: number) => void
}

type KeyedBlinding = Blinding & { key: string }

/** Mulberry32: the same cloud for the same grenade, every time it is drawn. */
const random = (seed: number): (() => number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const glowTexture = (() => {
  let texture: THREE.Texture | null = null
  return (): THREE.Texture => {
    if (texture) return texture
    const size = 128
    const data = new Uint8Array(size * size * 4)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const d = Math.hypot(x - size / 2 + 0.5, y - size / 2 + 0.5) / (size / 2)
        const value = Math.round(255 * Math.max(0, 1 - d) ** 2)
        data.set([value, value, value, 255], (y * size + x) * 4)
      }
    }
    texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
    texture.magFilter = texture.minFilter = THREE.LinearFilter
    texture.needsUpdate = true
    return texture
  }
})()

/**
 * Draws grenade effects into the world: HE explosions and their smoke as the
 * engine's sprites, a flashbang's burst of light, and a smoke grenade's cloud.
 * Effects follow the replay clock, so seeking back or forward redraws them
 * at the right age.
 */
export class WorldEffects {
  private readonly sprites = new Map<string, Promise<Frames | null>>()
  private readonly loaded = new Map<string, Frames | null>()
  private readonly active: Active[] = []
  private readonly blindings: KeyedBlinding[] = []
  private readonly fieldMaterials = new Map<string, THREE.SpriteMaterial>()
  private lastTime = -Infinity

  private readonly file: (path: string) => Promise<ArrayBuffer | null>

  constructor(file: (path: string) => Promise<ArrayBuffer | null>) {
    this.file = file
  }

  /** Loads the sprites the effects need, so they show from their first frame. */
  prepare(effects: WorldEffect[]): Promise<unknown> {
    const paths = new Set<string>()
    for (const effect of effects) {
      if (effect.kind === 'sprite' || effect.kind === 'field' || effect.kind === 'glow') paths.add(effect.sprite)
      else if (effect.kind === 'blood') {
        paths.add(effect.spray)
        if (effect.drop) paths.add(effect.drop)
      }
      else if (effect.kind === 'smoke-grenade') for (const path of SMOKE_PUFF_SPRITES) paths.add(path)
    }
    return Promise.all([...paths].map((path) => this.sprite(path)))
  }

  /**
   * Adds effects that just began. `sees` tells whether the followed player
   * has an unobstructed view of a point, for flashbangs; null when they are
   * dead or there is no one to blind.
   */
  add(
    parent: THREE.Object3D,
    effects: WorldEffect[],
    sees: ((point: THREE.Vector3) => FlashView | null) | null,
    now = -Infinity
  ): void {
    for (const effect of effects) {
      // A seek hands over the last seconds of effects; most fields are long gone.
      if (effect.kind === 'field' && now - effect.time > effect.life) continue
      if (effect.kind === 'glow' && now - effect.time > glowLifetime(effect.life)) continue
      if (effect.kind === 'blood' && now - effect.time > BLOOD_DROP_LIFE) continue
      // After a seek forward the session hands recent effects over again.
      const key = effectKey(effect)
      if (this.active.some((entry) => entry.key === key) || this.blindings.some((entry) => entry.key === key)) continue
      if (effect.kind === 'sprite') this.addSprite(parent, effect)
      else if (effect.kind === 'blood') this.addBlood(parent, effect)
      else if (effect.kind === 'glow') this.addGlow(parent, effect)
      else if (effect.kind === 'field') this.addField(parent, effect)
      else if (effect.kind === 'smoke-grenade') this.addSmoke(parent, effect)
      else this.addFlash(parent, effect, sees)
    }
  }

  /** Moves every effect to `time`; a seek back removes them all. */
  update(time: number): void {
    if (time < this.lastTime) this.clear()
    this.lastTime = time
    for (let index = this.active.length - 1; index >= 0; index--) {
      const entry = this.active[index]
      const age = time - entry.effect.time
      if (age < 0 || age > entry.lifetime) {
        this.remove(entry)
        this.active.splice(index, 1)
      } else entry.update(age)
    }
  }

  /** How white the followed player's screen is at `time`: 0 to 1. */
  whiteout(time: number): number {
    return whiteoutAt(this.blindings, time)
  }

  /** How long the followed player stays blinded after `time`, if they are. */
  blindness(time: number): { remaining: number; total: number } | null {
    return blindnessAt(this.blindings, time)
  }

  clear(): void {
    for (const entry of this.active) this.remove(entry)
    this.active.length = 0
    this.blindings.length = 0
  }

  dispose(): void {
    this.clear()
    for (const material of this.fieldMaterials.values()) material.dispose()
    this.fieldMaterials.clear()
    for (const frames of this.loaded.values()) frames?.textures.forEach((texture) => texture.dispose())
  }

  private sprite(path: string): Promise<Frames | null> {
    let pending = this.sprites.get(path)
    if (!pending) {
      pending = this.file(path).then((buffer) => {
        let frames: Frames | null = null
        if (buffer) {
          try {
            const parsed = Sprite.parse(buffer)
            frames = {
              textures: parsed.frames.map((frame) => {
                const texture = new THREE.DataTexture(frame.data, frame.width, frame.height, THREE.RGBAFormat)
                texture.colorSpace = THREE.SRGBColorSpace
                texture.magFilter = texture.minFilter = THREE.LinearFilter
                texture.flipY = false
                texture.needsUpdate = true
                return texture
              }),
              size: Math.max(...parsed.frames.map((frame) => Math.max(frame.width, frame.height)), 1)
            }
          } catch (error) {
            console.warn('[reel] unreadable effect sprite', path, error)
          }
        }
        this.loaded.set(path, frames)
        return frames
      })
      this.sprites.set(path, pending)
    }
    return pending
  }

  private billboard(texture: THREE.Texture, additive: boolean): THREE.Sprite {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: texture,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
        transparent: true,
        depthWrite: false
      })
    )
    sprite.renderOrder = 9
    return sprite
  }

  /**
   * A hit on a player, after the engine's R_BloodSprite: the spray sprite
   * plays once in a quarter of a second at the wound, and drops fall from it.
   */
  private addBlood(parent: THREE.Object3D, effect: Extract<WorldEffect, { kind: 'blood' }>): void {
    const spray = this.loaded.get(effect.spray)
    if (!spray?.textures.length) return
    const drops = effect.drop ? this.loaded.get(effect.drop) : null
    const [x, y, z] = effect.position
    const next = random(Math.round(effect.time * 1000) ^ Math.round(x * 7 + y * 13 + z * 17))
    const tint = bloodColor(effect.color)
    const objects: THREE.Sprite[] = []
    const puff = this.billboard(spray.textures[0], false)
    puff.material.color.copy(tint)
    puff.material.rotation = next() * Math.PI * 2
    // The engine draws it at amount/25 to amount/35 of the sprite and never
    // lets it shrink below a few pixels; a floor here keeps it readable in video.
    const size = spray.size * Math.max(effect.amount / 30, BLOOD_MIN_SCALE)
    puff.scale.set(size, size, 1)
    puff.position.set(x, y, z)
    parent.add(puff)
    objects.push(puff)
    const falling = drops?.textures.length
      ? Array.from({ length: Math.min(4 + effect.amount, BLOOD_MAX_DROPS) }, () => {
          const drop = this.billboard(drops.textures[Math.floor(next() * drops.textures.length)], false)
          drop.material.color.copy(tint)
          const dropSize = drops.size * (0.1 + next() * 0.12)
          drop.scale.set(dropSize, dropSize, 1)
          parent.add(drop)
          objects.push(drop)
          return { drop, velocity: [(next() - 0.5) * 220, (next() - 0.5) * 220, next() * 160] }
        })
      : []
    this.active.push({
      key: effectKey(effect),
      effect,
      objects,
      lifetime: falling.length ? BLOOD_DROP_LIFE : BLOOD_SPRAY_TIME,
      update: (age) => {
        puff.visible = age < BLOOD_SPRAY_TIME
        if (puff.visible) {
          const frame = Math.min(Math.floor((age / BLOOD_SPRAY_TIME) * spray.textures.length), spray.textures.length - 1)
          puff.material.map = spray.textures[frame]
        }
        for (const { drop, velocity } of falling) {
          drop.position.set(x + velocity[0] * age, y + velocity[1] * age, z + velocity[2] * age - 0.5 * BLOOD_GRAVITY * age * age)
          drop.material.opacity = Math.max(0, 1 - age / BLOOD_DROP_LIFE)
        }
      }
    })
  }

  private addSprite(parent: THREE.Object3D, effect: Extract<WorldEffect, { kind: 'sprite' }>): void {
    const frames = this.loaded.get(effect.sprite)
    if (!frames?.textures.length) return
    const sprite = this.billboard(frames.textures[0], effect.additive)
    // The engine tints TE_SMOKE to a random 20-35 of 255: a dark puff. A little
    // lighter here, so it still reads on a small or compressed video.
    if (!effect.additive) sprite.material.color.setScalar(0.3)
    const size = frames.size * effect.scale
    sprite.scale.set(size, size, 1)
    const [x, y, z] = effect.position
    sprite.position.set(x, y, z)
    parent.add(sprite)
    const lifetime = frames.textures.length / Math.max(effect.frameRate, 1)
    // TE_SMOKE drifts upwards as it plays; explosions stay put.
    const rise = effect.additive ? 0 : 30
    this.active.push({
      key: effectKey(effect),
      effect,
      objects: [sprite],
      lifetime,
      update: (age) => {
        const frame = Math.min(frames.textures.length - 1, Math.floor(age * effect.frameRate))
        sprite.material.map = frames.textures[frame]
        sprite.position.z = z + rise * age
        if (!effect.additive) sprite.material.opacity = Math.min(1, 2 * (1 - age / lifetime))
      }
    })
  }

  /**
   * TE_GLOWSPRITE: the red flash of a planted bomb. The engine draws a glow
   * whole whenever its centre is in view, so the ground right under the bomb
   * must not cut it: its depth is taken a little nearer to the camera.
   */
  private addGlow(parent: THREE.Object3D, effect: Extract<WorldEffect, { kind: 'glow' }>): void {
    const frames = this.loaded.get(effect.sprite)
    if (!frames?.textures.length) return
    const glow = this.billboard(frames.textures[0], true)
    const size = frames.size * effect.scale
    glow.scale.set(size, size, 1)
    const [x, y, z] = effect.position
    glow.position.set(x, y, z)
    glow.material.onBeforeCompile = (shader) => {
      shader.uniforms.nearer = { value: size }
      shader.vertexShader = shader.vertexShader
        .replace('void main() {', 'uniform float nearer;\nvoid main() {')
        .replace(
          'gl_Position = projectionMatrix * mvPosition;',
          `gl_Position = projectionMatrix * mvPosition;
          vec4 front = projectionMatrix * (mvPosition + vec4(0.0, 0.0, min(nearer, -mvPosition.z * 0.5), 0.0));
          gl_Position.z = front.z / front.w * gl_Position.w;`
        )
    }
    parent.add(glow)
    this.active.push({
      key: effectKey(effect),
      effect,
      objects: [glow],
      lifetime: glowLifetime(effect.life),
      update: (age) => {
        glow.material.opacity = effect.brightness * glowStrength(age, effect.life)
      }
    })
  }

  /**
   * TE_FIREFIELD, as the engine draws it: `count` sprites at random points in
   * a cube around the position (flat with TEFIRE_FLAG_PLANAR), at half
   * opacity with TEFIRE_FLAG_ALPHA, the animation stretched over their life
   * or looped at 15 fps with TEFIRE_FLAG_LOOP. A smoke cloud sends thousands,
   * so their materials are shared per frame.
   */
  private addField(parent: THREE.Object3D, effect: Extract<WorldEffect, { kind: 'field' }>): void {
    const frames = this.loaded.get(effect.sprite)
    if (!frames?.textures.length) return
    const [x, y, z] = effect.position
    const next = random(Math.round(x * 73856093) ^ Math.round(y * 19349663) ^ Math.round(effect.time * 1000))
    const alpha = (effect.flags & 8) !== 0
    const planar = (effect.flags & 16) !== 0
    const loop = (effect.flags & 4) !== 0
    const material = (frame: number): THREE.SpriteMaterial => {
      const key = `${effect.sprite}|${frame}|${alpha}`
      let shared = this.fieldMaterials.get(key)
      if (!shared) {
        shared = new THREE.SpriteMaterial({
          map: frames.textures[frame],
          transparent: true,
          opacity: alpha ? 0.5 : 1,
          alphaTest: alpha ? 0 : 0.5,
          depthWrite: false
        })
        this.fieldMaterials.set(key, shared)
      }
      return shared
    }
    const spread = (): number => (next() * 2 - 1) * effect.radius
    const sprites = Array.from({ length: Math.max(1, Math.min(effect.count, 64)) }, () => {
      const sprite = new THREE.Sprite(material(0))
      sprite.renderOrder = 9
      sprite.scale.set(frames.size, frames.size, 1)
      sprite.position.set(x + spread(), y + spread(), planar ? z : z + spread())
      parent.add(sprite)
      return sprite
    })
    const count = frames.textures.length
    this.active.push({
      key: effectKey(effect),
      effect,
      objects: sprites,
      shared: true,
      lifetime: effect.life,
      update: (age) => {
        const frame = loop ? Math.floor(age * 15) % count : Math.min(count - 1, Math.floor((age / effect.life) * count))
        const shared = material(frame)
        for (const sprite of sprites) sprite.material = shared
      }
    })
  }

  private addFlash(
    parent: THREE.Object3D,
    effect: WorldEffect,
    sees: ((point: THREE.Vector3) => FlashView | null) | null
  ): void {
    const [x, y, z] = effect.position
    const point = new THREE.Vector3(x, y, z)
    const glow = this.billboard(glowTexture(), true)
    glow.position.copy(point)
    parent.add(glow)
    this.active.push({
      key: effectKey(effect),
      effect,
      objects: [glow],
      lifetime: FLASH_GLOW_TIME,
      update: (age) => {
        const t = age / FLASH_GLOW_TIME
        const size = FLASH_GLOW_SIZE * (0.6 + 0.4 * t)
        glow.scale.set(size, size, 1)
        glow.material.opacity = 1 - t
      }
    })
    const blinding = sees ? blindingFor(effect.time, sees(point)) : null
    if (blinding) this.blindings.push({ ...blinding, key: effectKey(effect) })
  }

  private addSmoke(parent: THREE.Object3D, effect: WorldEffect): void {
    const frames = SMOKE_PUFF_SPRITES.map((path) => this.loaded.get(path)).find((candidate) => candidate?.textures.length)
    if (!frames) return
    const [x, y, z] = effect.position
    const next = random(Math.round(x * 73856093) ^ Math.round(y * 19349663) ^ Math.round(z * 83492791))
    const puffs = Array.from({ length: SMOKE_PUFFS }, () => {
      const angle = next() * Math.PI * 2
      const radius = SMOKE_RADIUS * Math.sqrt(next())
      const sprite = this.billboard(frames.textures[Math.floor(next() * frames.textures.length)], false)
      sprite.material.color.setScalar(0.62 + next() * 0.12)
      sprite.material.rotation = next() * Math.PI * 2
      sprite.position.set(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, z + 30 + next() * SMOKE_HEIGHT)
      parent.add(sprite)
      return { sprite, delay: next() * 0.8, size: SMOKE_PUFF_SIZE * (0.8 + next() * 0.5) }
    })
    this.active.push({
      key: effectKey(effect),
      effect,
      objects: puffs.map((puff) => puff.sprite),
      lifetime: SMOKE_HOLD + SMOKE_FADE,
      update: (age) => {
        const fade = age > SMOKE_HOLD ? 1 - (age - SMOKE_HOLD) / SMOKE_FADE : 1
        for (const puff of puffs) {
          const grow = Math.min(1, Math.max(0, (age - puff.delay) / SMOKE_GROW))
          const size = puff.size * (0.25 + 0.75 * grow)
          puff.sprite.scale.set(size, size, 1)
          puff.sprite.material.opacity = grow * fade
        }
      }
    })
  }

  private remove(entry: Active): void {
    for (const object of entry.objects) {
      object.removeFromParent()
      if (!entry.shared) object.material.dispose()
    }
  }
}
