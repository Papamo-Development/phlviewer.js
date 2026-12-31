import { HUD_SCREEN_HEIGHT, hudScale } from './hud-text.ts'

/** Planting is a three-second action in both CS 1.3 and CS 1.6.
 * HLTV does not receive the planter's private BarTime message. Its player
 * animation does record the action; holding C4 alone never starts the bar.
 */
export class PlantingProgress {
  private start: number | null = null
  private player: number | null = null
  private lastTime = -Infinity

  update(time: number, player: number | null, alive: boolean, sequence: string, planted: boolean): void {
    const arming = /(?:^|_)shoot_c4$/i.test(sequence)
    // GoldSrc returns the body to aim_c4 for the final 0.75-second C4_DROP
    // animation. That placement is still part of the same three-second bar.
    const placing = this.start !== null && time - this.start >= 2.25 && /(?:^|_)aim_c4$/i.test(sequence)
    if (player !== this.player || time < this.lastTime || !alive || planted || (!arming && !placing)) this.start = null
    if (alive && !planted && arming && this.start === null) this.start = time
    this.player = player
    this.lastTime = time
  }

  at(time: number): number | null {
    if (this.start === null || !Number.isFinite(time)) return null
    const elapsed = time - this.start
    return elapsed >= 0 && elapsed < 3 ? elapsed / 3 : null
  }
}

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

/**
 * The game's progress bar, measured on real CS 1.6 and CS 1.3 footage: a box a
 * quarter of the screen in and 64 pixels below the middle, half the screen
 * wide and 10 pixels tall, with a one-pixel outline and a six-pixel fill two
 * pixels inside it. Both are added to the picture (no dark backing), the
 * outline fainter than the fill. Laid out on the HUD's 480 pixel tall screen.
 */
export function drawPlantingProgress(context: Context, width: number, height: number, progress: number | null): void {
  if (progress === null || !Number.isFinite(progress)) return
  const scale = hudScale(height)
  const screenWidth = Math.round(width / scale)
  const x = Math.trunc(screenWidth / 4)
  const y = Math.trunc(HUD_SCREEN_HEIGHT / 2) + 64
  const wide = Math.trunc(screenWidth / 2)
  const tall = 10
  const fill = (left: number, top: number, w: number, h: number) =>
    context.fillRect(left * scale, top * scale, w * scale, h * scale)
  context.save()
  context.globalCompositeOperation = 'lighter'
  context.fillStyle = 'rgb(255, 160, 0)'
  context.globalAlpha = 160 / 255
  fill(x + 2, y + 2, Math.max(0, Math.min(1, progress)) * (wide - 4), tall - 4)
  context.globalAlpha = 100 / 255
  fill(x + 1, y, wide - 1, 1)
  fill(x, y, 1, tall - 1)
  fill(x + wide - 1, y + 1, 1, tall - 1)
  fill(x, y + tall - 1, wide - 1, 1)
  context.restore()
}
