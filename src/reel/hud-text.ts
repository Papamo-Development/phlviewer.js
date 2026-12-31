import type { HudText } from '../Replay/ReplayState.ts'
import type { TextFace } from './hud-font.ts'
import type { HudContext } from './reel-hud.ts'

/**
 * The game's HUD is laid out in screen pixels. The reel draws it for a screen
 * 480 pixels tall and enlarges that to the picture, so every part keeps the
 * size it has in a 640×480 game whatever the output is.
 */
export const HUD_SCREEN_HEIGHT = 480

/** Output pixels per HUD pixel. */
export const hudScale = (height: number): number => height / HUD_SCREEN_HEIGHT

/** The colour of a letter at this moment, as two additive layers: its own and the effect's. */
type LetterColor = { own: number; effect: number }

/** A whole pixel count, as the game's integer arithmetic gives. */
const whole = (value: number): number => Math.trunc(value)

/** CHudMessage::XPosition: -1 centres, other negatives count from the right edge. */
const xPosition = (x: number, width: number, totalWidth: number, screenWidth: number): number => {
  const position = x === -1 ? whole((screenWidth - width) / 2) : x < 0 ? whole((1 + x) * screenWidth - totalWidth) : whole(x * screenWidth)
  if (position + width > screenWidth) return screenWidth - width
  return Math.max(0, position)
}

/** CHudMessage::YPosition: -1 centres, other negatives count from the bottom. */
const yPosition = (y: number, height: number, screenHeight: number): number => {
  const position = y === -1 ? whole((screenHeight - height) * 0.5) : y < 0 ? whole((1 + y) * screenHeight - height) : whole(y * screenHeight)
  if (position + height > screenHeight) return screenHeight - height
  return Math.max(0, position)
}

const clampBlend = (blend: number): number => Math.min(255, Math.max(0, whole(blend)))

/**
 * How bright each letter is `time` seconds into a message, after
 * CHudMessage::MessageScanStart and MessageScanNextChar. The game mixes the
 * text colour with black (a fade) or with the effect colour; since it draws
 * additively, the mix is the same as two layers of those strengths.
 */
export const letterColors = (text: HudText, letters: number, lineBreaks: number, time: number): LetterColor[] => {
  const colors: LetterColor[] = []
  if (text.effect !== 2) {
    const fadeEnd = text.fadeIn + text.hold
    let blend = 0
    if (time < text.fadeIn) blend = ((text.fadeIn - time) / text.fadeIn) * 255
    else if (time > fadeEnd) blend = text.fadeOut > 0 ? ((time - fadeEnd) / text.fadeOut) * 255 : 255
    const own = (255 - clampBlend(blend)) / 256
    for (let index = 0; index < letters; index++) colors.push({ own, effect: 0 })
    return colors
  }
  // Written out letter by letter: each one starts in the effect colour and
  // settles into the text colour over `effectTime`.
  // The game counts line breaks in the length of the text, but not in the letters' turns.
  const fadeEnd = text.fadeIn * (letters + lineBreaks) + text.hold
  const fadeBlend = time > fadeEnd && text.fadeOut > 0 ? ((time - fadeEnd) / text.fadeOut) * 255 : 0
  for (let index = 0; index < letters; index++) {
    const letterTime = text.fadeIn * (index + 1)
    if (letterTime > time) {
      colors.push({ own: 0, effect: 0 })
      continue
    }
    const since = time - letterTime
    if (time > fadeEnd) colors.push({ own: (255 - clampBlend(fadeBlend)) / 256, effect: 0 })
    else if (since > text.effectTime) colors.push({ own: 255 / 256, effect: 0 })
    else {
      const blend = clampBlend(255 - (since * (1 / text.effectTime) * 255 + 0.5))
      colors.push({ own: (255 - blend) / 256, effect: blend / 256 })
    }
  }
  return colors
}

/**
 * Draws one server message as the game does (CHudMessage::MessageDrawScan):
 * in the HUD font, additively, so it lets the picture behind it show through
 * and has no outline. Lines are centred or aligned as the message asks.
 */
export const drawHudText = (
  context: HudContext,
  width: number,
  height: number,
  font: TextFace,
  text: HudText,
  time: number,
  /** The lines to show in place of the message's own, such as a translation. */
  replacement?: string[]
): void => {
  const elapsed = time - text.startedAt
  // The game still draws a message at the very moment it ends.
  if (elapsed < 0 || time > text.expiresAt) return
  const scale = hudScale(height)
  const screenWidth = Math.round(width / scale)
  const screenHeight = HUD_SCREEN_HEIGHT
  const lines = replacement ?? text.text.split('\n')
  const letters = lines.reduce((count, line) => count + [...line].length, 0)
  const widths = lines.map((line) => font.width(line))
  const totalWidth = Math.max(...widths)
  const colors = letterColors(text, letters, lines.length - 1, elapsed)
  let y = yPosition(text.y, lines.length * font.height, screenHeight)
  let letter = 0
  lines.forEach((line, index) => {
    let x = xPosition(text.x, widths[index], totalWidth, screenWidth)
    for (const character of line) {
      const color = colors[letter++]
      const at = x * scale
      let advance = 0
      if (color.own > 0 || color.effect === 0)
        advance = font.draw(context, character, at, y * scale, { color: text.color, scale, alpha: color.own })
      if (color.effect > 0)
        advance = font.draw(context, character, at, y * scale, { color: text.effectColor, scale, alpha: color.effect })
      x += advance / scale
    }
    y += font.height
  })
}
