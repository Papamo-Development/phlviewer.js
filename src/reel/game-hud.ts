import type { KillIcon, KillIcons } from './kill-icons.ts'
import { PAIN_VISIBLE } from './damage-direction.ts'

type HudContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

/** What the CS HUD shows for the followed player; null hides a part. */
export type GameHudData = {
  health: number | null
  armor: number | null
  helmet: boolean
  money: number | null
  ammo: { clip: number; reserve: number } | null
  /** Weapon name for its ammo icon, such as `ak47`. */
  weapon: string | null
  roundTimeLeft: number | null
  bombPlanted: boolean
  /** Damage arc strengths: front, right, rear, left, from `damageAt`. */
  damage: readonly [number, number, number, number]
}

/** CS draws health in red at 25 or less (RGB_REDISH). */
const LOW_HEALTH_COLOR = [250, 0, 0] as const
/** Base level of the HUD digits; the game uses MIN_ALPHA 100 and brightens on change. */
const HUD_ALPHA = 0.85

const recoloured = new WeakMap<KillIcon, Map<string, CanvasImageSource>>()

/** The icon redrawn in another colour; the sprites are pre-tinted HUD orange. */
export const tinted = (icon: KillIcon, color: readonly [number, number, number]): CanvasImageSource => {
  const key = color.join(',')
  let cache = recoloured.get(icon)
  if (!cache) recoloured.set(icon, (cache = new Map()))
  const cached = cache.get(key)
  if (cached) return cached
  const canvas =
    typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(icon.width, icon.height)
      : Object.assign(document.createElement('canvas'), { width: icon.width, height: icon.height })
  const context = canvas.getContext('2d') as HudContext
  context.drawImage(icon.image, 0, 0)
  const pixels = context.getImageData(0, 0, icon.width, icon.height)
  for (let index = 0; index < pixels.data.length; index += 4) {
    const level = pixels.data[index] / 255
    pixels.data[index] = color[0] * level
    pixels.data[index + 1] = color[1] * level
    pixels.data[index + 2] = color[2] * level
  }
  context.putImageData(pixels, 0, 0)
  cache.set(key, canvas)
  return canvas
}

/**
 * Draws the Counter-Strike 1.6 HUD from the game's own `640hud` sprites, at
 * the game's 640×480 positions scaled to the output height.
 */
export const drawGameHud = (
  context: HudContext,
  width: number,
  height: number,
  sprites: KillIcons,
  data: GameHudData
): void => {
  const scale = (height / 480) * 0.9
  const digit = sprites.get('number_0')
  if (!digit) return
  const digitWidth = digit.width * scale
  const fontHeight = digit.height * scale
  // CS: y = ScreenHeight - FontHeight - FontHeight / 2.
  const baseline = height - fontHeight * 1.5

  context.save()
  context.globalCompositeOperation = 'lighter'
  context.globalAlpha = HUD_ALPHA

  const draw = (name: string, x: number, y: number, color?: readonly [number, number, number]) => {
    const icon = sprites.get(name)
    if (!icon) return 0
    context.drawImage(color ? tinted(icon, color) : icon.image, x, y, icon.width * scale, icon.height * scale)
    return icon.width * scale
  }
  /** Draws digits left to right from `x`; returns the width used. */
  const number = (value: number, x: number, y: number, minDigits = 1, color?: readonly [number, number, number]) => {
    const text = String(Math.max(0, Math.floor(value))).padStart(minDigits, '0')
    for (let index = 0; index < text.length; index++) draw(`number_${text[index]}`, x + index * digitWidth, y, color)
    return text.length * digitWidth
  }
  const iconY = (name: string) => baseline + fontHeight / 2 - ((sprites.get(name)?.height ?? 0) * scale) / 2

  // Health, bottom left.
  if (data.health !== null) {
    const color = data.health <= 25 ? LOW_HEALTH_COLOR : undefined
    const x = 12 * scale
    const crossWidth = draw('cross', x, iconY('cross'), color)
    number(data.health, x + crossWidth + 4 * scale, baseline, 1, color)
  }

  // Armor at a fifth of the width, as in the game.
  if (data.armor !== null) {
    const x = width / 5
    const icon = data.helmet ? 'suithelmet_full' : 'suit_full'
    const iconWidth = draw(data.armor > 0 ? icon : 'suit_empty', x, iconY(icon))
    number(data.armor, x + iconWidth + 4 * scale, baseline)
  }

  // Round timer, bottom centre; the game hides it once the bomb is planted.
  if (data.roundTimeLeft !== null && !data.bombPlanted) {
    const seconds = Math.ceil(data.roundTimeLeft)
    const minutes = Math.floor(seconds / 60)
    const watchWidth = (sprites.get('stopwatch')?.width ?? 0) * scale
    const total = watchWidth + 6 * scale + digitWidth * 3 + 8 * scale
    let x = width / 2 - total / 2
    x += draw('stopwatch', x, iconY('stopwatch')) + 6 * scale
    x += number(minutes, x, baseline)
    // A colon from two small squares, like the game's timer.
    const dot = Math.max(2, 3 * scale)
    context.fillStyle = 'rgb(255, 160, 0)'
    context.fillRect(x + 2 * scale, baseline + fontHeight * 0.3, dot, dot)
    context.fillRect(x + 2 * scale, baseline + fontHeight * 0.65, dot, dot)
    number(seconds % 60, x + 8 * scale, baseline, 2)
  }

  // Ammo, bottom right: clip | reserve, then the weapon's ammo icon.
  if (data.ammo && data.weapon) {
    const iconName = `ammo_${data.weapon}`
    const iconWidth = (sprites.get(iconName)?.width ?? 0) * scale
    const clipText = String(data.ammo.clip).length
    const reserveText = String(data.ammo.reserve).length
    const dividerWidth = 2 * scale
    const total = clipText * digitWidth + 10 * scale + dividerWidth + 10 * scale + reserveText * digitWidth + 6 * scale + iconWidth
    let x = width - 16 * scale - total
    x += number(data.ammo.clip, x, baseline) + 10 * scale
    const divider = sprites.get('divider')
    if (divider) draw('divider', x, baseline + fontHeight / 2 - (divider.height * scale) / 2)
    x += dividerWidth + 10 * scale
    x += number(data.ammo.reserve, x, baseline) + 6 * scale
    draw(iconName, x, iconY(iconName))
  }

  // Money above the ammo, right aligned, when a sidecar file supplies it.
  if (data.money !== null) {
    const y = height - fontHeight * 3
    const dollarWidth = (sprites.get('dollar')?.width ?? 0) * scale
    const text = String(Math.max(0, Math.floor(data.money))).length
    const x = width - 16 * scale - dollarWidth - 4 * scale - text * digitWidth
    draw('dollar', x, y)
    number(data.money, x + dollarWidth + 4 * scale, y)
  }

  // Damage arcs around the crosshair, at CHudHealth::DrawPain's offsets,
  // always red (owner's choice), brightness by strength.
  const painColor = LOW_HEALTH_COLOR
  data.damage.forEach((strength, side) => {
    if (strength <= PAIN_VISIBLE) return
    const icon = sprites.get(`pain_${side}`)
    if (!icon) return
    const w = icon.width * scale
    const h = icon.height * scale
    const cx = width / 2
    const cy = height / 2
    const [x, y] = [
      [cx - w / 2, cy - h * 3],
      [cx + w * 2, cy - h / 2],
      [cx - w / 2, cy + h * 2],
      [cx - w * 3, cy - h / 2]
    ][side]
    context.globalAlpha = Math.max(strength, 0.5)
    context.drawImage(tinted(icon, painColor), x, y, w, h)
  })

  context.restore()
}
