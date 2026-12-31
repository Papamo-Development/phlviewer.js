import * as THREE from 'three'
import { Sprite } from '../Parsers/Sprite.ts'
import { parseMuzzleFlashType } from './effect-rules.ts'

export { muzzleFlashAttachment, parseMuzzleFlashType, sequenceMuzzleFlash } from './effect-rules.ts'

/** The engine keeps a flash for one frame; two frames at 60 fps stay visible. */
const FLASH_TIME = 0.035

type Frames = THREE.Texture[]

/**
 * Draws muzzle flash sprites additively, facing the camera with a random
 * roll, and removes them after a frame or two.
 */
export class MuzzleFlashes {
  private readonly sprites: Promise<Frames | null>[]
  private readonly loaded: (Frames | null)[] = [null, null, null]
  private readonly active: { sprite: THREE.Sprite; until: number }[] = []
  private serial = 0

  constructor(file: (path: string) => Promise<ArrayBuffer | null>) {
    this.sprites = [1, 2, 3].map((number, index) =>
      file(`sprites/muzzleflash${number}.spr`).then((buffer) => {
        if (!buffer) return null
        try {
          const frames = Sprite.parse(buffer).frames.map((frame) => {
            const texture = new THREE.DataTexture(frame.data, frame.width, frame.height, THREE.RGBAFormat)
            texture.colorSpace = THREE.SRGBColorSpace
            texture.magFilter = texture.minFilter = THREE.LinearFilter
            texture.needsUpdate = true
            texture.userData.size = Math.max(frame.width, frame.height)
            return texture
          })
          this.loaded[index] = frames
          return frames
        } catch (error) {
          console.warn('[reel] unreadable muzzle flash sprite', number, error)
          return null
        }
      })
    )
  }

  /** Resolves once the sprites have loaded, so the first shot has a flash. */
  ready(): Promise<unknown> {
    return Promise.all(this.sprites)
  }

  /** Shows a flash at `position` (in `parent`'s space) until `time` + a frame. */
  add(parent: THREE.Object3D, position: THREE.Vector3, options: string, time: number, sizeScale = 1): void {
    const { sprite: index, scale } = parseMuzzleFlashType(options)
    const frames = this.loaded[index] ?? this.loaded.find((candidate) => candidate)
    if (!frames?.length) return
    const seed = ++this.serial
    const texture = frames[seed % frames.length]
    const material = new THREE.SpriteMaterial({
      map: texture,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      // The first-person picture is mirrored for a right-handed player, which turns the sprite's face away.
      side: THREE.DoubleSide,
      // The engine rolls each flash randomly; a fixed sequence keeps reels repeatable.
      rotation: ((seed * 137) % 360) * (Math.PI / 180)
    })
    const sprite = new THREE.Sprite(material)
    const size = (texture.userData.size as number) * scale * sizeScale
    sprite.scale.set(size, size, 1)
    sprite.position.copy(position)
    sprite.renderOrder = 10
    parent.add(sprite)
    this.active.push({ sprite, until: time + FLASH_TIME })
  }

  /** Removes flashes that have had their frame; a seek back removes all. */
  update(time: number): void {
    for (let index = this.active.length - 1; index >= 0; index--) {
      const flash = this.active[index]
      if (time <= flash.until && time >= flash.until - FLASH_TIME - 0.5) continue
      flash.sprite.removeFromParent()
      flash.sprite.material.dispose()
      this.active.splice(index, 1)
    }
  }
}
