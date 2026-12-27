import type { HudContext } from './reel-hud.ts'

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
export const drawAnnouncement = (context: HudContext, width: number, height: number, text: string, secondsLeft: number): void => {
  if (!text || secondsLeft <= 0) return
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

/** The message in English, as the server words it. */
export const roundMvpLines = (mvp: RoundMvp): string[] => [
  `${mvp.side === 'ct' ? 'CT' : 'T'} win`,
  `MVP: ${mvp.player}`,
  `${mvp.award} (${mvp.value})`
]

/**
 * The round's MVP where the server puts it, 23 % down the screen, in its
 * colour and the font the game uses for server messages ("Legacy_CreditsFont").
 */
export const drawRoundMvp = (context: HudContext, width: number, height: number, lines: string[], secondsLeft: number): void => {
  if (secondsLeft <= 0) return
  const unit = Math.min(width, height) / 720
  drawLines(context, width, height * 0.23, lines, {
    font: `700 ${22 * unit}px "Trebuchet MS", "Fira Sans", sans-serif`,
    color: 'rgb(255, 190, 70)',
    lineHeight: 26 * unit,
    shadow: Math.max(1, unit),
    alpha: secondsLeft / ANNOUNCEMENT_FADE
  })
}
