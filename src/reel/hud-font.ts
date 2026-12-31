import type { HudContext } from './reel-hud.ts'

type FontCanvas = HTMLCanvasElement | OffscreenCanvas

/**
 * One of the game's own bitmap fonts (a `qfont_t` lump of `gfx.wad` or
 * `fonts.wad`): 256 glyphs of one height in a 256 pixel wide picture.
 */
export type BitmapFont = {
  /** Height of every glyph, in font pixels. */
  height: number
  /** Width of each glyph by character code; 0 for a character the font lacks. */
  widths: Uint8Array
  /** Left and top of each glyph in the picture, by character code. */
  origins: Uint16Array
  pictureWidth: number
  pictureHeight: number
  /** Brightness of every picture pixel, 0 to 255. */
  levels: Uint8Array
  /** 1 where the pixel is part of a glyph (or its outline), 0 where it is empty. */
  solid: Uint8Array
  /** Tinted copies of the picture, by colour and blending. */
  tinted: Map<string, FontCanvas>
}

/**
 * The fonts the engine draws HUD text with. `credits` is the "HUD font"
 * (`creditsfont` in `gfx.wad`): server messages on the screen. `console` are
 * the three sizes of the console font (`font0`…`font2` in `fonts.wad`): chat,
 * the names in the kill feed and the game's centre messages; the engine picks
 * one by screen width.
 */
export type HudFonts = {
  credits: BitmapFont | null
  console: (BitmapFont | null)[]
}

const PICTURE_WIDTH = 256
const GLYPHS = 256
/** Bytes before the pixels: four integers and an offset and width per glyph. */
const HEADER = 16 + GLYPHS * 4
const MAX_TINTS = 48

const createCanvas = (width: number, height: number): FontCanvas => {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

/** Finds a lump by name in a WAD3 file; null when the file has none. */
const wadLump = (wad: ArrayBuffer, name: string): { offset: number; length: number } | null => {
  const view = new DataView(wad)
  if (wad.byteLength < 12 || view.getUint32(0, true) !== 0x33444157) return null
  const count = view.getInt32(4, true)
  const directory = view.getInt32(8, true)
  for (let index = 0; index < count; index++) {
    const entry = directory + index * 32
    if (entry + 32 > wad.byteLength) return null
    let lump = ''
    for (let at = 0; at < 16; at++) {
      const code = view.getUint8(entry + 16 + at)
      if (!code) break
      lump += String.fromCharCode(code)
    }
    if (lump.toLowerCase() === name) return { offset: view.getInt32(entry, true), length: view.getInt32(entry + 8, true) }
  }
  return null
}

/**
 * Reads a font lump. Its pixels are palette indices; index 255 is empty. The
 * HUD font is shades of grey on black; the console font is a light fill with
 * a dark outline.
 */
export const parseBitmapFont = (wad: ArrayBuffer, name: string): BitmapFont | null => {
  const lump = wadLump(wad, name)
  if (!lump) return null
  const view = new DataView(wad)
  // The first integer is not the picture width: the picture is always 256 wide.
  const pictureHeight = view.getInt32(lump.offset + 4, true)
  const height = view.getInt32(lump.offset + 12, true)
  const pixels = lump.offset + HEADER
  const palette = pixels + PICTURE_WIDTH * pictureHeight + 2
  if (height <= 0 || pictureHeight <= 0 || palette + 768 > wad.byteLength) return null
  const widths = new Uint8Array(GLYPHS)
  const origins = new Uint16Array(GLYPHS * 2)
  for (let code = 0; code < GLYPHS; code++) {
    const start = view.getUint16(lump.offset + 16 + code * 4, true)
    const width = view.getUint16(lump.offset + 18 + code * 4, true)
    const top = Math.floor(start / PICTURE_WIDTH)
    if (top + height > pictureHeight) continue
    widths[code] = Math.min(255, width)
    origins[code * 2] = start % PICTURE_WIDTH
    origins[code * 2 + 1] = top
  }
  const bytes = new Uint8Array(wad)
  const levels = new Uint8Array(PICTURE_WIDTH * pictureHeight)
  const solid = new Uint8Array(PICTURE_WIDTH * pictureHeight)
  for (let index = 0; index < levels.length; index++) {
    const color = bytes[pixels + index]
    if (color === 255) continue
    const entry = palette + color * 3
    levels[index] = Math.max(bytes[entry], bytes[entry + 1], bytes[entry + 2])
    solid[index] = 1
  }
  return { height, widths, origins, pictureWidth: PICTURE_WIDTH, pictureHeight, levels, solid, tinted: new Map() }
}

/** Loads the engine's fonts from the game files; a font the files lack is null. */
export const loadHudFonts = async (file: (path: string) => Promise<ArrayBuffer | null>): Promise<HudFonts> => {
  const [gfx, fonts] = await Promise.all([file('gfx.wad'), file('fonts.wad')])
  const read = (wad: ArrayBuffer | null, name: string): BitmapFont | null => {
    try {
      return wad ? parseBitmapFont(wad, name) : null
    } catch (error) {
      console.warn('[reel] unreadable font', name, error)
      return null
    }
  }
  return {
    credits: read(gfx, 'creditsfont'),
    console: [read(fonts, 'font0'), read(fonts, 'font1'), read(fonts, 'font2')]
  }
}

/**
 * The console font the engine uses on a screen this wide: the small one up to
 * 640, the large one from 1280.
 */
export const consoleFont = (fonts: HudFonts, screenWidth: number): BitmapFont | null => {
  const wanted = screenWidth <= 640 ? 0 : screenWidth >= 1280 ? 2 : 1
  return fonts.console[wanted] ?? fonts.console.find(Boolean) ?? null
}

/**
 * The character codes the font draws for a text. The fonts hold one byte per
 * character (Windows-1252), so anything else has no glyph and is left out.
 */
const glyphCodes = (font: BitmapFont, text: string): number[] => {
  const codes: number[] = []
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0
    if (code === 32 || (code > 32 && code < GLYPHS && font.widths[code])) codes.push(code)
  }
  return codes
}

/** Width of one line of text in font pixels. */
export const textWidth = (font: BitmapFont, text: string): number =>
  glyphCodes(font, text).reduce((width, code) => width + font.widths[code], 0)

export type FontBlend = 'additive' | 'solid'

/**
 * The font picture in one colour. Additive: the colour with the brightness as
 * its opacity, to draw with the `lighter` operation, which is the engine's
 * additive blending (black adds nothing). Solid: the colour multiplied by the
 * brightness, opaque where there is a glyph, as the engine draws a font whose
 * dark outline must stay dark.
 */
const tintedPicture = (font: BitmapFont, color: readonly [number, number, number], blend: FontBlend): FontCanvas => {
  const key = `${color[0]},${color[1]},${color[2]},${blend}`
  const cached = font.tinted.get(key)
  if (cached) return cached
  const canvas = createCanvas(font.pictureWidth, font.pictureHeight)
  const context = canvas.getContext('2d') as HudContext
  const pixels = context.createImageData(font.pictureWidth, font.pictureHeight)
  // The console fonts' fill is grey 192; solid text takes the full colour there.
  let brightest = 1
  if (blend === 'solid') for (const level of font.levels) if (level > brightest) brightest = level
  for (let index = 0; index < font.levels.length; index++) {
    const level = blend === 'solid' ? (font.levels[index] * 255) / brightest : font.levels[index]
    const to = index * 4
    if (blend === 'additive') {
      pixels.data[to] = color[0]
      pixels.data[to + 1] = color[1]
      pixels.data[to + 2] = color[2]
      pixels.data[to + 3] = level
    } else if (font.solid[index]) {
      pixels.data[to] = (color[0] * level) / 255
      pixels.data[to + 1] = (color[1] * level) / 255
      pixels.data[to + 2] = (color[2] * level) / 255
      pixels.data[to + 3] = 255
    }
  }
  context.putImageData(pixels, 0, 0)
  // Fading text asks for many colours; forget the oldest.
  if (font.tinted.size >= MAX_TINTS) font.tinted.delete(font.tinted.keys().next().value as string)
  font.tinted.set(key, canvas)
  return canvas
}

export type TextStyle = {
  color: readonly [number, number, number]
  /** Output pixels per font pixel. */
  scale: number
  /** How the glyphs meet the picture behind them; additive by default. */
  blend?: FontBlend
  /** 0 to 1; with additive blending this is the text's brightness. */
  alpha?: number
  /** A black copy one font pixel down and right, under solid text (VGUI2's "dropshadow"). */
  shadow?: boolean
}

/**
 * Draws one line of text with its top left corner at (x, y), in output
 * pixels, and returns the width drawn in output pixels.
 */
export const drawBitmapText = (
  context: HudContext,
  font: BitmapFont,
  text: string,
  x: number,
  y: number,
  style: TextStyle
): number => {
  const blend = style.blend ?? 'additive'
  const alpha = Math.min(1, Math.max(0, style.alpha ?? 1))
  const codes = glyphCodes(font, text)
  let advance = 0
  if (alpha > 0) {
    const picture = tintedPicture(font, style.color, blend)
    context.save()
    context.globalCompositeOperation = blend === 'additive' ? 'lighter' : 'source-over'
    context.globalAlpha = alpha
    // A whole-number scale keeps the font's own pixels; any other is smoothed.
    context.imageSmoothingEnabled = !Number.isInteger(style.scale)
    for (const code of codes) {
      const width = font.widths[code]
      if (code !== 32)
        context.drawImage(
          picture,
          font.origins[code * 2],
          font.origins[code * 2 + 1],
          width,
          font.height,
          x + advance * style.scale,
          y,
          width * style.scale,
          font.height * style.scale
        )
      advance += width
    }
    context.restore()
  } else {
    for (const code of codes) advance += font.widths[code]
  }
  return advance * style.scale
}

/**
 * A font HUD text is drawn in, whichever kind it is: one of the game's bitmap
 * fonts, or a system font where the game itself uses one (CS 1.6 draws its
 * text through VGUI2 in Windows fonts). Sizes are in font pixels.
 */
export type TextFace = {
  height: number
  width(text: string): number
  /** Draws one line with its top left corner at (x, y) in output pixels; returns the width drawn there. */
  draw(context: HudContext, text: string, x: number, y: number, style: TextStyle): number
}

export const bitmapFace = (font: BitmapFont): TextFace => ({
  height: font.height,
  width: (text) => textWidth(font, text),
  draw: (context, text, x, y, style) => drawBitmapText(context, font, text, x, y, style)
})

let measuring: HudContext | null = null

/**
 * A system font as VGUI2 sets it: `tall` is the height of a line, of which the
 * letters' own size is about six sevenths. Letters advance by whole pixels,
 * as the game's do.
 */
export const systemFace = (family: string, tall: number, weight: number): TextFace => {
  const size = (tall * 6) / 7
  const font = (scale: number) => `${weight} ${size * scale}px ${family}`
  const width = (text: string): number => {
    measuring ??= createCanvas(1, 1).getContext('2d') as HudContext
    measuring.font = font(1)
    let total = 0
    for (const character of text) total += Math.round(measuring.measureText(character).width)
    return total
  }
  return {
    height: tall,
    width,
    draw: (context, text, x, y, style) => {
      const alpha = Math.min(1, Math.max(0, style.alpha ?? 1))
      if (alpha > 0) {
        context.save()
        context.globalCompositeOperation = (style.blend ?? 'additive') === 'additive' ? 'lighter' : 'source-over'
        context.globalAlpha = alpha
        context.font = font(style.scale)
        context.textAlign = 'left'
        context.textBaseline = 'top'
        const top = y + (tall - size) * 0.5 * style.scale
        const colors = style.shadow && style.blend === 'solid' ? ['#000', ''] : ['']
        for (const shadow of colors) {
          context.fillStyle = shadow || `rgb(${style.color[0]}, ${style.color[1]}, ${style.color[2]})`
          const offset = shadow ? style.scale : 0
          let advance = 0
          for (const character of text) {
            context.fillText(character, x + advance * style.scale + offset, top + offset)
            advance += width(character)
          }
        }
        context.restore()
      }
      return width(text) * style.scale
    }
  }
}

/**
 * The font server messages are drawn in: the game's own HUD font where the
 * game files have it and the game uses it (CS 1.3 and older), else the font
 * CS 1.6 names for them ("Legacy_CreditsFont" in TrackerScheme.res).
 */
export const hudMessageFace = (fonts: HudFonts, legacyGame: boolean): TextFace =>
  legacyGame && fonts.credits ? bitmapFace(fonts.credits) : systemFace('"Trebuchet MS", "Fira Sans", sans-serif', 20, 700)

/** How a game draws its console text: chat, kill feed names and centre messages. */
export type ConsoleText = { face: TextFace; blend: FontBlend; shadow: boolean; legacy: boolean }

/**
 * The console text of the game a recording is from. CS 1.3 and older draw the
 * bitmap console font, added to the picture; CS 1.6 draws "EngineFont" of
 * TrackerScheme.res, solid with a drop shadow. Null when a CS 1.3 recording's
 * game files have no console font.
 */
export const consoleText = (fonts: HudFonts, legacyGame: boolean, screenWidth: number): ConsoleText | null => {
  if (!legacyGame) return { face: systemFace('Verdana, "DejaVu Sans", sans-serif', 12, 600), blend: 'solid', shadow: true, legacy: false }
  const font = consoleFont(fonts, screenWidth)
  return font && { face: bitmapFace(font), blend: 'solid', shadow: false, legacy: true }
}
