import type { KillIcon, KillIcons } from './kill-icons.ts'
import { PAIN_VISIBLE } from './damage-direction.ts'
import { hudScale } from './hud-text.ts'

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
  /** The recording's time in seconds, for the parts that blink. */
  time?: number
  /**
   * Seconds since each number last changed; the game brightens a number that
   * changed and lets it dim again over five seconds. Left out, nothing flashes.
   */
  since?: { health?: number; armor?: number; ammo?: number; money?: number }
  /** How much the money last changed by, shown above it while it flashes. */
  moneyDelta?: number
}

/**
 * Remembers when a HUD number last changed, for its flash. Going back in time
 * (a seek) or watching someone else forgets it: nothing flashes until the
 * next change.
 */
export class ValueClock {
  private value: number | null = null
  private owner: unknown = undefined
  private changedAt = -Infinity
  private lastTime = -Infinity
  /** The amount of the last change. */
  delta = 0

  /** Seconds since `value` last changed, as of `time`; `owner` is whose number it is. */
  since(value: number | null, time: number, owner: unknown = undefined): number {
    if (time < this.lastTime || owner !== this.owner || value === null || this.value === null) {
      this.changedAt = -Infinity
      this.delta = 0
    } else if (value !== this.value) {
      this.changedAt = time
      this.delta = value - this.value
    }
    this.value = value
    this.owner = owner
    this.lastTime = time
    return time - this.changedAt
  }
}

/** The game's flashes fall by 20 a second from 100 (or 200 for ammo). */
const FLASH_RATE = 20
/** Brightness of health or armor `seconds` after a change: MIN_ALPHA + fade / FADE_TIME × 128, of 255. */
const changedAlpha = (seconds: number | undefined): number =>
  seconds === undefined ? MIN_ALPHA : Math.trunc(100 + (128 * Math.max(0, 100 - FLASH_RATE * seconds)) / 100) / 255
/** Seconds the money stays lit after a change. */
const MONEY_FLASH = 5
const GREEN = [0, 160, 0] as const

/** CS draws health in this red at 25 or less (CHudHealth::GetPainColor). */
const LOW_HEALTH_COLOR = [250, 0, 0] as const
/** The game's HUD colour and its red (RGB_YELLOWISH, RGB_REDISH). */
const HUD_COLOR = [255, 160, 0] as const
const RED = [255, 16, 16] as const
/**
 * How bright the HUD is at rest (MIN_ALPHA of 255). The game adds its HUD to
 * the picture at this strength, which is why the digits look see-through.
 */
const MIN_ALPHA = 100 / 255
/** Seconds the last twenty of the round clock take to change colour, at most. */
const PANIC_SECONDS = 20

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
 * Draws the player's HUD from the game's own `640hud` sprites exactly where
 * the game puts each part on a 640×480 screen (CHudHealth, CHudBattery,
 * CHudTimer, CHudAmmo and CHudMoney), enlarged to the output height. Like the
 * game it adds the sprites to the picture at a low strength, so they are
 * see-through, and works in whole HUD pixels.
 */
export const drawGameHud = (
  context: HudContext,
  width: number,
  height: number,
  sprites: KillIcons,
  data: GameHudData
): void => {
  const digit = sprites.get('number_0')
  if (!digit) return
  const scale = hudScale(height)
  const screenWidth = Math.round(width / scale)
  const screenHeight = Math.round(height / scale)
  const fontWidth = digit.width
  const fontHeight = digit.height
  // CS: y = ScreenHeight - FontHeight - FontHeight / 2, in whole pixels.
  const baseline = screenHeight - fontHeight - Math.trunc(fontHeight / 2)

  context.save()
  context.globalCompositeOperation = 'lighter'
  context.imageSmoothingEnabled = !Number.isInteger(scale)

  type Color = readonly [number, number, number]
  /** Draws a sprite, or its `rows` from `top`, at a HUD position; returns its width. */
  const draw = (name: string, x: number, y: number, color: Color = HUD_COLOR, alpha = MIN_ALPHA, top = 0, rows?: number) => {
    const icon = sprites.get(name)
    if (!icon) return 0
    const tall = rows ?? icon.height - top
    if (tall <= 0) return icon.width
    context.globalAlpha = alpha
    context.drawImage(
      color === HUD_COLOR ? icon.image : tinted(icon, color),
      0, top, icon.width, tall,
      x * scale, (y + top) * scale, icon.width * scale, tall * scale
    )
    return icon.width
  }
  /** FillRGBA: a rectangle added to the picture. */
  const fill = (x: number, y: number, wide: number, tall: number, color: Color, alpha: number) => {
    context.globalAlpha = alpha
    context.fillStyle = `rgb(${color[0]}, ${color[1]}, ${color[2]})`
    context.fillRect(x * scale, y * scale, wide * scale, tall * scale)
  }
  /**
   * DrawHudNumber with DHN_3DIGITS | DHN_DRAWZERO: three digit places from
   * `x`, the unused leading ones left empty. Returns the x after them.
   */
  const number3 = (value: number, x: number, y: number, color: Color = HUD_COLOR, alpha = MIN_ALPHA) => {
    const shown = Math.max(0, Math.min(999, Math.floor(value)))
    const text = String(shown).padStart(3, ' ')
    for (let index = 0; index < 3; index++)
      if (text[index] !== ' ') draw(`number_${text[index]}`, x + index * fontWidth, y, color, alpha)
    return x + 3 * fontWidth
  }
  /**
   * DrawHudNumber2: the number right-aligned in `places` digit places from
   * `x`, with leading zeros when asked. Returns the x after them.
   */
  const number2 = (value: number, x: number, y: number, places: number, zeros: boolean, color: Color = HUD_COLOR, alpha = MIN_ALPHA) => {
    const digits = String(Math.max(0, Math.floor(value)))
    const text = zeros ? digits.padStart(places, '0') : digits
    const right = x + places * fontWidth
    for (let index = 0; index < text.length; index++)
      draw(`number_${text[text.length - 1 - index]}`, right - (index + 1) * fontWidth, y, color, alpha)
    return right
  }

  // Health, bottom left: bright red from 15 down, red from 25 down.
  if (data.health !== null) {
    const color = data.health > 25 ? HUD_COLOR : LOW_HEALTH_COLOR
    const alpha = data.health <= 15 ? 1 : changedAlpha(data.since?.health)
    const crossWidth = sprites.get('cross')?.width ?? 0
    draw('cross', Math.trunc(crossWidth / 2), baseline, color, alpha)
    number3(data.health, crossWidth + Math.trunc(fontWidth / 2), baseline, color, alpha)
  }

  // Armor at a fifth of the width. The game draws the full suit and then, on
  // top, as much of the "empty" one from the bottom up as there is armor.
  if (data.armor !== null) {
    const x = Math.trunc(screenWidth / 5)
    const full = data.helmet ? 'suithelmet_full' : 'suit_full'
    const empty = data.helmet ? 'suithelmet_empty' : 'suit_empty'
    const iconHeight = sprites.get(full)?.height ?? 0
    const alpha = changedAlpha(data.since?.armor)
    draw(full, x, baseline, HUD_COLOR, alpha)
    const top = Math.trunc(iconHeight * (100 - Math.min(100, data.armor)) * 0.01)
    const emptyWidth = draw(sprites.has(empty) ? empty : 'suit_empty', x, baseline, HUD_COLOR, alpha, top)
    number3(data.armor, x + emptyWidth, baseline, HUD_COLOR, alpha)
  }

  // Round clock, bottom centre; hidden once the bomb is planted.
  if (data.roundTimeLeft !== null && !data.bombPlanted) {
    const left = Math.max(0, Math.trunc(data.roundTimeLeft))
    const minutes = Math.trunc(left / 60)
    const seconds = left - minutes * 60
    // In the last twenty seconds it blinks red, faster as the time runs out.
    let color: Color = HUD_COLOR
    if (left <= PANIC_SECONDS && data.time !== undefined) {
      const period = seconds / 40 + 0.1
      if (Math.floor(data.time / period) % 2 === 0) color = RED
    }
    // The stopwatch, two digit places for the minutes, half a place for the
    // colon and two for the seconds, centred as one.
    const watchWidth = sprites.get('stopwatch')?.width ?? 0
    const colonWidth = Math.trunc(fontWidth / 2)
    let x = Math.trunc((screenWidth - (watchWidth + 4 * fontWidth + colonWidth)) / 2)
    const y = Math.trunc(screenHeight - 1.5 * fontHeight)
    draw('stopwatch', x, y, color)
    x = number2(minutes, x + watchWidth, y, 2, minutes >= 10, color)
    const dot = x + Math.trunc(colonWidth / 2)
    fill(dot, y + Math.trunc(fontHeight / 4), 2, 2, color, MIN_ALPHA * MIN_ALPHA)
    fill(dot, y + fontHeight - Math.trunc(fontHeight / 4), 2, 2, color, MIN_ALPHA * MIN_ALPHA)
    number2(seconds, x + colonWidth, y, 2, true, color)
  }

  // Ammo, bottom right: clip | reserve, then the weapon's ammo icon.
  if (data.ammo && data.weapon) {
    const iconName = `ammo_${data.weapon}`
    const icon = sprites.get(iconName)
    const iconWidth = icon?.width ?? 0
    // A shot or a reload lights the ammo up: 200 of 255, dimming by 20 a second to the resting 100.
    const since = data.since?.ammo
    const alpha = since === undefined ? MIN_ALPHA : Math.trunc(Math.max(100, 200 - FLASH_RATE * since)) / 255
    let x: number
    if (data.ammo.clip < 0) {
      // A weapon with no magazine (a grenade, the bomb): only how many are carried.
      x = screenWidth - 4 * fontWidth - iconWidth
    } else {
      x = screenWidth - 8 * fontWidth - iconWidth
      x = number3(data.ammo.clip, x, baseline, HUD_COLOR, alpha)
      const barWidth = Math.trunc(fontWidth / 10)
      x += Math.trunc(fontWidth / 2)
      fill(x, baseline, barWidth, fontHeight, HUD_COLOR, alpha)
      x += barWidth + Math.trunc(fontWidth / 2)
    }
    x = number3(data.ammo.reserve, x, baseline, HUD_COLOR, alpha)
    draw(iconName, x, baseline - Math.trunc((icon?.height ?? 0) / 8), HUD_COLOR, alpha)
  }

  // Money above the ammo, in five digit places after the dollar sign.
  if (data.money !== null) {
    const dollar = sprites.get('dollar')
    const dollarWidth = dollar?.width ?? 0
    const digitsOf = (value: number) => Math.max(5, String(Math.max(0, Math.floor(value))).length)
    const base = screenWidth - dollarWidth * 7
    const y = screenHeight - 3 * fontHeight
    // After a change the money is bright and tinted green (a gain) or red (a
    // loss), and the amount shows above it; both settle over five seconds.
    const since = data.since?.money
    const delta = data.moneyDelta ?? 0
    const progress = since === undefined ? 1 : Math.min(1, Math.max(0, since / MONEY_FLASH))
    let color: Color = HUD_COLOR
    if (progress < 1 && delta !== 0) {
      color =
        delta > 0
          ? [Math.trunc(progress * HUD_COLOR[0]), GREEN[1], GREEN[2]]
          : [RED[0], Math.trunc(RED[1] + progress * (HUD_COLOR[1] - RED[1])), Math.trunc(RED[2] - progress * RED[2])]
      const amount = Math.abs(delta)
      const places = digitsOf(amount)
      const x = base - (places - 5) * fontWidth
      const top = Math.trunc(y - (dollar?.height ?? 0) * 1.5)
      const deltaColor: Color = delta > 0 ? GREEN : RED
      const deltaAlpha = Math.trunc(255 - progress * 255) / 255
      draw(delta > 0 ? 'plus' : 'minus', x, top, deltaColor, deltaAlpha)
      number2(amount, x + dollarWidth, top, places, false, deltaColor, deltaAlpha)
      fill(x + Math.trunc(dollarWidth / 4), top + Math.trunc(fontHeight / 4), 2, 2, deltaColor, deltaAlpha * deltaAlpha)
    }
    const alpha = Math.trunc(255 - progress * (255 - 100)) / 255
    const places = digitsOf(data.money)
    const x = base - (places - 5) * fontWidth
    draw('dollar', x, y, color, alpha)
    number2(data.money, x + dollarWidth, y, places, false, color, alpha)
    // The game also fills a small square over the dollar sign.
    fill(x + Math.trunc(dollarWidth / 4), y + Math.trunc(fontHeight / 4), 2, 2, color, alpha * alpha)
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
