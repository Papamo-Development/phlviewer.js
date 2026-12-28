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

/** The game's centred orange progress rail, included in playback and export. */
export function drawPlantingProgress(context: Context, width: number, height: number, progress: number | null): void {
  if (progress === null || !Number.isFinite(progress)) return
  const scale = height / 480
  const w = Math.min(width * 0.6, 300 * scale)
  const h = Math.max(6, 10 * scale)
  const edge = Math.max(1, scale)
  const x = (width - w) / 2
  const y = height * 0.6
  context.save()
  context.fillStyle = 'rgba(0,0,0,0.65)'
  context.fillRect(x, y, w, h)
  context.strokeStyle = 'rgb(255,160,0)'
  context.lineWidth = edge
  context.strokeRect(x, y, w, h)
  context.fillStyle = 'rgb(255,160,0)'
  context.fillRect(x + edge * 2, y + edge * 2, Math.max(0, w - edge * 4) * Math.max(0, Math.min(1, progress)), Math.max(0, h - edge * 4))
  context.restore()
}
