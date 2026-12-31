import type { ConsoleText } from './hud-font.ts'
import { hudScale } from './hud-text.ts'
import type { HudContext } from './reel-hud.ts'

/** The engine's default text colour (`con_color`). */
const CONSOLE_COLOR = [255, 160, 0] as const

/** Seconds a message takes to fade away at its end. */
const ANNOUNCEMENT_FADE = 0.4

const drawLines = (
  context: HudContext,
  width: number,
  top: number,
  lines: string[],
  style: { font: string; color: string; lineHeight: number; shadow: number; alpha: number }
): void => {
  context.save()
  context.globalAlpha = Math.min(1, style.alpha)
  context.textAlign = 'center'
  context.textBaseline = 'top'
  context.font = style.font
  lines.forEach((line, index) => {
    const y = top + index * style.lineHeight
    // The last argument squeezes a long message into a narrow picture.
    context.fillStyle = '#000000'
    context.fillText(line, width / 2 + style.shadow, y + style.shadow, width * 0.92)
    context.fillStyle = style.color
    context.fillText(line, width / 2, y, width * 0.92)
  })
  context.restore()
}

/**
 * The game's message in the middle of the screen, as the engine draws it: its
 * own font (Verdana with a drop shadow, "EngineFont" in TrackerScheme.res) in
 * the default `con_color`, 35 % down the screen.
 */
export const drawAnnouncement = (
  context: HudContext,
  width: number,
  height: number,
  text: string,
  secondsLeft: number,
  /** The console text of a game that prints the message itself in its console font (CS 1.3 and older). */
  consoleText: ConsoleText | null = null
): void => {
  if (!text || secondsLeft <= 0) return
  if (consoleText) {
    // The engine's centre print: each line centred, in the console font and
    // colour, from 35 % down the screen; it goes at once, without a fade.
    const scale = hudScale(height)
    const screenWidth = Math.round(width / scale)
    const lines = text.split('\n')
    let y = lines.length <= 4 ? Math.trunc((height / scale) * 0.35) : 48
    for (const line of lines) {
      const x = Math.trunc((screenWidth - consoleText.face.width(line)) / 2)
      consoleText.face.draw(context, line, x * scale, y * scale, { color: CONSOLE_COLOR, scale, blend: consoleText.blend })
      y += consoleText.face.height
    }
    return
  }
  const unit = Math.min(width, height) / 720
  drawLines(context, width, height * 0.35, [text], {
    font: `600 ${18 * unit}px Verdana, "DejaVu Sans", sans-serif`,
    color: 'rgb(255, 180, 30)',
    lineHeight: 22 * unit,
    shadow: Math.max(1, unit),
    alpha: secondsLeft / ANNOUNCEMENT_FADE
  })
}

/** A round's winner and best player, as the match server announces them. */
export type RoundMvp = {
  side: 'ct' | 'terrorist'
  player: string
  /** What they earned it for, such as "Pain Train - damage". */
  award: string
  value: number
}

const MVP_TEXT = /^(CT|T) win\nMVP: (.+)\n(.+) \((\d+)\)$/

/** Reads the server's three-line message; null for any other text on the HUD. */
export const parseRoundMvp = (text: string): RoundMvp | null => {
  const match = MVP_TEXT.exec(text.trim())
  return match && { side: match[1] === 'CT' ? 'ct' : 'terrorist', player: match[2], award: match[3], value: Number(match[4]) }
}

/** The message in English, with the winning side spelled out. */
export const roundMvpLines = (mvp: RoundMvp): string[] => [
  mvp.side === 'ct' ? 'Counter Terrorist Win' : 'Terrorist Win',
  `MVP: ${mvp.player}`,
  `${mvp.award} (${mvp.value})`
]
