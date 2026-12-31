import { parseHudText } from './effect-rules.ts'
import type { HudContext } from './reel-hud.ts'

type RadarPosition = { x: number; y: number; z: number }
type RadarMark = 'dot' | 'above' | 'below'

/** The radar's own sprite, tinted the game's green and ready to draw additively. */
export type NativeRadarSprite = {
  width: number
  height: number
  image: HTMLCanvasElement | OffscreenCanvas
}

export type NativeRadarData = {
  viewer: RadarPosition
  viewYaw: number
  viewerTeam: 'ct' | 'terrorist'
  /** Teammates of the viewed player, excluding the viewer. */
  teammates: readonly (RadarPosition & { alive: boolean; carriesBomb?: boolean; vip?: boolean })[]
  bomb?: (RadarPosition & { planted: boolean }) | null
  /** Replay seconds since the current bomb drop or plant message. */
  time: number
}

const RADAR_SCALE = 32
const HEIGHT_THRESHOLD = 128
const BOMB_FLASH_INTERVAL = 0.5
const BOMB_FLASH_COUNT = 99999
/** The game tints the radar sprite this colour (CHudRadar::Draw). */
const RADAR_COLOR = [25, 75, 25] as const

/** Projects GoldSrc positions to HUD pixels relative to the radar centre. */
export const worldToRadar = (
  viewer: RadarPosition,
  viewYaw: number,
  object: RadarPosition,
  maxRadius: number
): RadarPosition => {
  // The client nudges zero deltas before measuring the angle and distance.
  const dx = object.x - viewer.x || 0.00001
  const dy = object.y - viewer.y || 0.00001
  const offset = (viewYaw * Math.PI) / 180 - Math.atan2(dy, dx)
  const radius = Math.min(Math.hypot(dx, dy) / RADAR_SCALE, maxRadius)
  return { x: radius * Math.sin(offset), y: -radius * Math.cos(offset), z: viewer.z - object.z }
}

/** The projected height is viewer minus object, so negative means the object is higher. */
export const radarMark = (dz: number): RadarMark => {
  if (dz <= -HEIGHT_THRESHOLD) return 'above'
  if (dz >= HEIGHT_THRESHOLD) return 'below'
  return 'dot'
}

/**
 * Loads the radar sprite named by `sprites/hud.txt` (the 640 pixel set) and
 * tints it. The sprite is additive: black adds nothing, so the picture behind
 * the radar shows through it.
 */
export const loadNativeRadar = async (
  file: (path: string) => Promise<ArrayBuffer | null>
): Promise<NativeRadarSprite | null> => {
  const hudText = await file('sprites/hud.txt')
  const entry = hudText && parseHudText(new TextDecoder().decode(hudText)).find(({ name }) => name === 'radar')
  const sheet = entry ? entry.sheet : 'radar640'
  const buffer = await file(`sprites/${sheet}.spr`)
  if (!buffer) return null

  // Keep the legacy sprite parser out of the pure replay math's Node imports.
  const { Sprite } = await import('../Parsers/Sprite.ts')
  let frame: ReturnType<typeof Sprite.parse>['frames'][number] | undefined
  try {
    frame = Sprite.parse(buffer).frames[0]
  } catch (error) {
    console.warn('[reel] unreadable radar sprite', sheet, error)
    return null
  }
  if (!frame) return null

  const { x, y, width, height } = entry || { x: 0, y: 0, width: frame.width, height: frame.height }
  if (![x, y, width, height].every(Number.isInteger) || x < 0 || y < 0 || width <= 0 || height <= 0) return null
  if (x + width > frame.width || y + height > frame.height) return null

  const image = typeof OffscreenCanvas !== 'undefined'
    ? new OffscreenCanvas(width, height)
    : Object.assign(document.createElement('canvas'), { width, height })
  const context = image.getContext('2d') as HudContext | null
  if (!context) return null
  const pixels = context.createImageData(width, height)
  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      const from = ((y + row) * frame.width + x + column) * 4
      const to = (row * width + column) * 4
      // The engine multiplies each channel of the sprite by the tint.
      pixels.data[to] = (frame.data[from] * RADAR_COLOR[0]) / 255
      pixels.data[to + 1] = (frame.data[from + 1] * RADAR_COLOR[1]) / 255
      pixels.data[to + 2] = (frame.data[from + 2] * RADAR_COLOR[2]) / 255
      pixels.data[to + 3] = 255
    }
  }
  context.putImageData(pixels, 0, 0)
  return { width, height, image }
}

type MarkRect = readonly [left: number, top: number, width: number, height: number]

/**
 * The marks as the game fills them (the FillRGBA calls of DrawRadarDot, DrawT,
 * DrawFlippedT and DrawCross), in HUD pixels from the mark's position: a 4×4
 * dot for someone on the viewer's level, a T for someone higher, an upside
 * down T for someone lower, and a cross for the planted bomb.
 */
const MARK_RECTS: Record<RadarMark | 'cross', readonly MarkRect[]> = {
  dot: [[-2, -2, 4, 4]],
  above: [[-2, -2, 6, 2], [0, 0, 2, 4]],
  below: [[0, -2, 2, 4], [-2, 2, 6, 2]],
  cross: [[0, 0, 2, 2], [-2, -2, 2, 2], [-2, 2, 2, 2], [2, -2, 2, 2], [2, 2, 2, 2]]
}

/**
 * Draws the player's radar in the top left corner as the game does: the green
 * sprite added to the picture, a white mark per living teammate (red for the
 * bomb carrier or VIP) turned so that the viewer looks up the radar, and for
 * a terrorist the dropped or planted bomb, flashing. `scale` is output pixels
 * per HUD pixel.
 */
export const drawNativeRadar = (
  context: HudContext,
  scale: number,
  sprite: NativeRadarSprite,
  data: NativeRadarData
): void => {
  if (!(scale > 0) || !Number.isFinite(scale)) return
  // CHudRadar: iMaxRadius is half the sprite's width, and also the centre.
  const radius = sprite.width / 2

  context.save()
  try {
    context.globalAlpha = 1
    context.globalCompositeOperation = 'lighter'
    context.imageSmoothingEnabled = !Number.isInteger(scale)
    context.drawImage(sprite.image, 0, 0, Math.round(sprite.width * scale), Math.round(sprite.height * scale))

    const mark = (object: RadarPosition, color: string, planted = false) => {
      const position = worldToRadar(data.viewer, data.viewYaw, object, radius)
      // The game truncates the position to whole HUD pixels.
      const x = radius + Math.trunc(position.x)
      const y = radius + Math.trunc(position.y)
      context.fillStyle = color
      for (const [left, top, width, height] of MARK_RECTS[planted ? 'cross' : radarMark(position.z)]) {
        const x1 = Math.round((x + left) * scale)
        const y1 = Math.round((y + top) * scale)
        const x2 = Math.round((x + left + width) * scale)
        const y2 = Math.round((y + top + height) * scale)
        if (x2 > x1 && y2 > y1) context.fillRect(x1, y1, x2 - x1, y2 - y1)
      }
    }

    for (const teammate of data.teammates) {
      if (teammate.alive) mark(teammate, teammate.carriesBomb || teammate.vip ? 'rgb(255, 16, 16)' : '#fff')
    }

    // BombDrop starts visible and the client toggles only after each deadline.
    // Use elapsed replay time to get that phase even after seeking backwards.
    if (data.viewerTeam === 'terrorist' && data.bomb && data.time >= 0) {
      const flashes = Math.ceil(data.time / BOMB_FLASH_INTERVAL)
      if (flashes < BOMB_FLASH_COUNT && flashes % 2 === 0) mark(data.bomb, '#f00', data.bomb.planted)
    }
  } finally {
    context.restore()
  }
}
