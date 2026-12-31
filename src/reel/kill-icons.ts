import { Sprite } from '../Parsers/Sprite.ts'
import { parseHudText } from './effect-rules.ts'

export { killIconName, parseHudText } from './effect-rules.ts'

type IconCanvas = HTMLCanvasElement | OffscreenCanvas

export type KillIcon = { image: IconCanvas; width: number; height: number }

/** Kill icons by HUD sprite name, such as `d_ak47` and `d_headshot`. */
export type KillIcons = ReadonlyMap<string, KillIcon>

/** CS draws death notice icons in the default HUD colour. */
const HUD_COLOR = [255, 160, 0] as const

const createCanvas = (width: number, height: number): IconCanvas => {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

/**
 * Loads the death notice icons (`d_*` entries of `sprites/hud.txt`), tinted
 * in the HUD colour. Draw them with the `lighter` composite operation: the
 * sheets are additive, so black is transparent.
 */
/** HUD pieces used besides the death notice icons. */
const HUD_PIECES = /^(?:d_.+|number_\d|cross|suit_full|suit_empty|suithelmet_full|suithelmet_empty|dollar|stopwatch|divider|c4|minus|plus)$/

/**
 * Loads the HUD sprites the reel draws, tinted in the HUD colour: death
 * notice icons and HUD pieces from `sprites/hud.txt`, and each weapon's ammo
 * icon from `sprites/weapon_<name>.txt` as `ammo_<name>`.
 */
export const loadKillIcons = async (
  file: (path: string) => Promise<ArrayBuffer | null>,
  weapons: readonly string[] = []
): Promise<KillIcons> => {
  const icons = new Map<string, KillIcon>()
  const hudText = await file('sprites/hud.txt')
  const entries = hudText
    ? parseHudText(new TextDecoder().decode(hudText)).filter((entry) => HUD_PIECES.test(entry.name))
    : []
  const weaponFiles = await Promise.all(weapons.map((weapon) => file(`sprites/weapon_${weapon}.txt`)))
  weaponFiles.forEach((text, index) => {
    const ammo = text ? parseHudText(new TextDecoder().decode(text)).find((entry) => entry.name === 'ammo') : undefined
    if (ammo) entries.push({ ...ammo, name: `ammo_${weapons[index]}` })
  })
  if (!entries.length) return icons

  const sheets = new Map<string, Promise<{ width: number; height: number; data: Uint8Array } | null>>()
  const sheet = (name: string) => {
    let pending = sheets.get(name)
    if (!pending) {
      pending = file(`sprites/${name}.spr`).then((buffer) => {
        if (!buffer) return null
        try {
          const frame = Sprite.parse(buffer).frames[0]
          return frame ? { width: frame.width, height: frame.height, data: frame.data } : null
        } catch (error) {
          console.warn('[reel] unreadable HUD sprite', name, error)
          return null
        }
      })
      sheets.set(name, pending)
    }
    return pending
  }

  await Promise.all(
    entries.map(async (entry) => {
      const source = await sheet(entry.sheet)
      if (!source) return
      const image = createCanvas(entry.width, entry.height)
      const context = image.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null
      if (!context) return
      const pixels = context.createImageData(entry.width, entry.height)
      for (let row = 0; row < entry.height; row++) {
        for (let column = 0; column < entry.width; column++) {
          const sx = entry.x + column
          const sy = entry.y + row
          if (sx >= source.width || sy >= source.height) continue
          const from = (sy * source.width + sx) * 4
          const to = (row * entry.width + column) * 4
          const level = Math.max(source.data[from], source.data[from + 1], source.data[from + 2]) / 255
          pixels.data[to] = HUD_COLOR[0] * level
          pixels.data[to + 1] = HUD_COLOR[1] * level
          pixels.data[to + 2] = HUD_COLOR[2] * level
          pixels.data[to + 3] = 255
        }
      }
      context.putImageData(pixels, 0, 0)
      icons.set(entry.name, { image, width: entry.width, height: entry.height })
    })
  )
  // The damage direction arcs: one frame each for front, right, rear and left.
  const pain = await file('sprites/640_pain.spr')
  if (pain) {
    try {
      Sprite.parse(pain).frames.slice(0, 4).forEach((frame, index) => {
        const image = createCanvas(frame.width, frame.height)
        const context = image.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null
        if (!context) return
        const pixels = context.createImageData(frame.width, frame.height)
        for (let from = 0; from < frame.width * frame.height * 4; from += 4) {
          const level = Math.max(frame.data[from], frame.data[from + 1], frame.data[from + 2]) / 255
          pixels.data[from] = HUD_COLOR[0] * level
          pixels.data[from + 1] = HUD_COLOR[1] * level
          pixels.data[from + 2] = HUD_COLOR[2] * level
          pixels.data[from + 3] = 255
        }
        context.putImageData(pixels, 0, 0)
        icons.set(`pain_${index}`, { image, width: frame.width, height: frame.height })
      })
    } catch (error) {
      console.warn('[reel] unreadable damage sprite', error)
    }
  }
  return icons
}
