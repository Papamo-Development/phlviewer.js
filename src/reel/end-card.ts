/**
 * The closing card of a highlight reel: the service's or community's logo
 * with the player's name under it. Animated, and drawn into the same 2D
 * canvas as the clips, so playback and the exported MP4 match.
 */
export type EndCard = {
  /** The 1.6 Competitive or partner logo; null draws the name alone. */
  logo: CanvasImageSource | null
  /** The player's in-game name. */
  name: string
  /** Accent for the underline and the light sweep, as a CSS colour. */
  accent?: string
  /** Seconds the card lasts; at least 2.5. */
  seconds?: number
}

export const END_CARD_SECONDS = 4.5

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value))
/** Progress of `t` through [start, end], eased. */
const phase = (t: number, start: number, end: number): number => clamp01((t - start) / (end - start))
const easeOutCubic = (x: number): number => 1 - (1 - x) ** 3
const easeOutBack = (x: number): number => {
  const c = 1.70158
  return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
}

const imageSize = (image: CanvasImageSource): { width: number; height: number } => {
  const value = image as { naturalWidth?: number; naturalHeight?: number; width?: unknown; height?: unknown }
  const width = value.naturalWidth || (typeof value.width === 'number' ? value.width : 0)
  const height = value.naturalHeight || (typeof value.height === 'number' ? value.height : 0)
  return { width: width || 1, height: height || 1 }
}

/**
 * The logo shrunk to `width` by halving in steps with high-quality smoothing,
 * so a large source stays sharp; one direct 4× reduction blurs and shimmers.
 * Kept per logo and size, since every frame draws the same one.
 */
const scaledLogos = new WeakMap<object, { width: number; canvas: HTMLCanvasElement }>()
const scaledLogo = (logo: CanvasImageSource, width: number, height: number): CanvasImageSource => {
  const cached = scaledLogos.get(logo as object)
  if (cached && cached.width === width) return cached.canvas
  let source: CanvasImageSource = logo
  let { width: w, height: h } = imageSize(logo)
  while (w / 2 >= width) {
    const step = document.createElement('canvas')
    step.width = Math.round(w / 2)
    step.height = Math.round(h / 2)
    const context = step.getContext('2d')!
    context.imageSmoothingQuality = 'high'
    context.drawImage(source, 0, 0, step.width, step.height)
    source = step
    w = step.width
    h = step.height
  }
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')!
  context.imageSmoothingQuality = 'high'
  context.drawImage(source, 0, 0, width, height)
  scaledLogos.set(logo as object, { width, canvas })
  return canvas
}

/**
 * Draws the card `t` seconds in. `background` is the reel's last frame,
 * which fades into the card.
 */
export function drawEndCard(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  card: EndCard,
  t: number,
  background: CanvasImageSource | null
): void {
  const total = Math.max(2.5, card.seconds ?? END_CARD_SECONDS)
  const accent = card.accent ?? '#fbbf24'
  const unit = height / 1080
  context.save()
  context.globalAlpha = 1
  context.fillStyle = '#050505'
  context.fillRect(0, 0, width, height)

  // The last frame of the play darkens and drifts as the card comes in.
  const fade = easeOutCubic(phase(t, 0, 0.7))
  if (background) {
    const zoom = 1 + 0.04 * easeOutCubic(phase(t, 0, total))
    context.globalAlpha = 1 - 0.85 * fade
    context.drawImage(background, (width - width * zoom) / 2, (height - height * zoom) / 2, width * zoom, height * zoom)
    context.globalAlpha = 1
  }
  const glow = context.createRadialGradient(width / 2, height * 0.45, 0, width / 2, height * 0.45, height * 0.7)
  glow.addColorStop(0, `rgba(255, 255, 255, ${0.07 * fade})`)
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  context.fillStyle = glow
  context.fillRect(0, 0, width, height)

  // The logo scales in with a slight overshoot, then a band of light crosses it.
  const centreY = height * (card.name ? 0.42 : 0.5)
  if (card.logo) {
    const appear = phase(t, 0.3, 1.1)
    const scale = 0.6 + 0.4 * easeOutBack(appear)
    const size = imageSize(card.logo)
    const box = 440 * unit
    const fit = Math.min(box / size.width, box / size.height)
    // Scaled once to its resting size; the overshoot only stretches it a little.
    const logo = scaledLogo(card.logo, Math.round(size.width * fit), Math.round(size.height * fit))
    const w = size.width * fit * scale
    const h = size.height * fit * scale
    const x = (width - w) / 2
    const y = centreY - h / 2
    context.imageSmoothingQuality = 'high'
    context.globalAlpha = easeOutCubic(appear)
    context.drawImage(logo, x, y, w, h)
    const sweep = phase(t, 1.1, 1.8)
    if (sweep > 0 && sweep < 1) {
      // Light only where the logo is drawn.
      const layer = document.createElement('canvas')
      layer.width = Math.ceil(w)
      layer.height = Math.ceil(h)
      const light = layer.getContext('2d')!
      light.drawImage(logo, 0, 0, w, h)
      light.globalCompositeOperation = 'source-in'
      const band = -w * 0.5 + sweep * w * 2
      const shine = light.createLinearGradient(band - w * 0.25, 0, band + w * 0.25, h)
      shine.addColorStop(0, 'rgba(255,255,255,0)')
      shine.addColorStop(0.5, 'rgba(255,255,255,0.75)')
      shine.addColorStop(1, 'rgba(255,255,255,0)')
      light.fillStyle = shine
      light.fillRect(0, 0, w, h)
      context.globalAlpha = 1
      context.drawImage(layer, x, y)
    }
    context.globalAlpha = 1
  }

  // The name rises into place under the logo, then an accent line grows from its centre.
  if (card.name) {
    const rise = easeOutCubic(phase(t, 1.0, 1.6))
    const nameY = (card.logo ? centreY + 290 * unit : centreY) + (1 - rise) * 30 * unit
    context.globalAlpha = rise
    context.fillStyle = '#ffffff'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    let fontSize = 72 * unit
    context.font = `700 ${fontSize}px system-ui, "Segoe UI", sans-serif`
    const maxWidth = width * 0.8
    const measured = context.measureText(card.name).width
    if (measured > maxWidth) {
      fontSize *= maxWidth / measured
      context.font = `700 ${fontSize}px system-ui, "Segoe UI", sans-serif`
    }
    context.shadowColor = 'rgba(0, 0, 0, 0.6)'
    context.shadowBlur = 18 * unit
    context.fillText(card.name, width / 2, nameY)
    context.shadowBlur = 0
    const line = easeOutCubic(phase(t, 1.3, 1.9))
    const lineWidth = Math.min(context.measureText(card.name).width, maxWidth) * line
    context.globalAlpha = rise
    context.fillStyle = accent
    context.fillRect(width / 2 - lineWidth / 2, nameY + fontSize * 0.7, lineWidth, 6 * unit)
    context.globalAlpha = 1
  }

  // Everything fades out over the last half second.
  const out = phase(t, total - 0.5, total)
  if (out > 0) {
    context.globalAlpha = out
    context.fillStyle = '#000000'
    context.fillRect(0, 0, width, height)
  }
  context.restore()
}
