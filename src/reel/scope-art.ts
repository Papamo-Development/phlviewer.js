import { Sprite } from '../Parsers/Sprite.ts'
import { SCOPE_PIECES, SCOPED_WEAPONS, tgaBlackMask, type ScopeArt, type ScopePicture } from './crosshair.ts'
import { parseHudText } from './effect-rules.ts'

// Reads the sniper scope's pictures from the game files. It is apart from
// crosshair.ts so that file stays free of the sprite reader.

type HudContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
type Picture = HTMLCanvasElement | OffscreenCanvas

const createPicture = (width: number, height: number): Picture => {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height)
  return Object.assign(document.createElement('canvas'), { width, height })
}

const pictureOf = (rgba: Uint8Array | Uint8ClampedArray, width: number, height: number): ScopePicture | null => {
  const image = createPicture(width, height)
  const context = image.getContext('2d') as HudContext | null
  if (!context) return null
  const pixels = context.createImageData(width, height)
  pixels.data.set(rgba)
  context.putImageData(pixels, 0, 0)
  return { image, width, height }
}

const ARCS = ['scope_arc_nw', 'scope_arc_ne', 'scope_arc', 'scope_arc_sw'] as const

/**
 * Loads the scope from the game files. `legacy` is CS 1.3, which has the
 * eight sprites; CS 1.6 has the four `scope_arc` pictures. A game folder that
 * lacks them gives null there and the scope falls back to a drawn lens.
 */
export const loadScopeArt = async (
  file: (path: string) => Promise<ArrayBuffer | null>,
  legacy: boolean
): Promise<ScopeArt> => {
  const sprite = async (name: string, cut?: { x: number; y: number; width: number; height: number }): Promise<ScopePicture | null> => {
    const buffer = await file(`sprites/${name}.spr`)
    if (!buffer) return null
    try {
      const frame = Sprite.parse(buffer).frames[0]
      if (!frame) return null
      if (!cut || (cut.x === 0 && cut.y === 0 && cut.width === frame.width && cut.height === frame.height))
        return pictureOf(frame.data, frame.width, frame.height)
      const part = new Uint8Array(cut.width * cut.height * 4)
      for (let row = 0; row < cut.height && cut.y + row < frame.height; row++) {
        const start = ((cut.y + row) * frame.width + cut.x) * 4
        part.set(frame.data.subarray(start, start + Math.min(cut.width, frame.width - cut.x) * 4), row * cut.width * 4)
      }
      return pictureOf(part, cut.width, cut.height)
    } catch (error) {
      console.warn('[reel] unreadable scope sprite', name, error)
      return null
    }
  }

  const zoom = new Map<string, ScopePicture>()
  const sheets = new Map<string, Promise<ScopePicture | null>>()
  await Promise.all([...SCOPED_WEAPONS].map(async (weapon) => {
    const text = await file(`sprites/weapon_${weapon}.txt`)
    const entry = text ? parseHudText(new TextDecoder().decode(text)).find((candidate) => candidate.name === 'zoom') : undefined
    if (!entry) return
    const key = `${entry.sheet} ${entry.x} ${entry.y} ${entry.width} ${entry.height}`
    let pending = sheets.get(key)
    if (!pending) sheets.set(key, (pending = sprite(entry.sheet, entry)))
    const art = await pending
    if (art) zoom.set(weapon, art)
  }))

  let pieces: Map<string, ScopePicture> | null = null
  let arcs: ScopeArt['arcs'] = null
  if (legacy) {
    const loaded = await Promise.all(SCOPE_PIECES.map((name) => sprite(name)))
    if (loaded.every(Boolean)) pieces = new Map(SCOPE_PIECES.map((name, index) => [name, loaded[index] as ScopePicture]))
  } else {
    const loaded = await Promise.all(ARCS.map(async (name) => {
      const buffer = await file(`sprites/${name}.tga`)
      const mask = buffer ? tgaBlackMask(buffer) : null
      return mask ? pictureOf(mask.data, mask.width, mask.height) : null
    }))
    if (loaded.every(Boolean)) arcs = loaded as unknown as [ScopePicture, ScopePicture, ScopePicture, ScopePicture]
  }
  return { zoom, pieces, arcs }
}
