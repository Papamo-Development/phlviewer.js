/**
 * Draws a flashbang blinding as an indicator instead of a white screen: a
 * light tint, and in the centre an eye with a slash inside a ring that empties
 * as the blindness wears off.
 */
export const drawBlindIndicator = (
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  blindness: { remaining: number; total: number },
  whiteout: number
): void => {
  const unit = height / 1080
  const left = Math.max(0, Math.min(1, blindness.remaining / blindness.total))
  context.save()
  // A hint of the flash, strongest while fully blind; the game stays readable.
  context.fillStyle = `rgba(255, 255, 255, ${(0.22 * whiteout).toFixed(3)})`
  context.fillRect(0, 0, width, height)

  const x = width / 2
  const y = height / 2
  const radius = 64 * unit
  const line = 9 * unit
  // Fades in over the first tenth of a second and out over the last quarter.
  const elapsed = blindness.total - blindness.remaining
  context.globalAlpha = Math.min(1, elapsed / 0.1, blindness.remaining / 0.25)

  context.fillStyle = 'rgba(0, 0, 0, 0.45)'
  context.beginPath()
  context.arc(x, y, radius + line, 0, Math.PI * 2)
  context.fill()
  context.lineWidth = line
  context.strokeStyle = 'rgba(255, 255, 255, 0.18)'
  context.beginPath()
  context.arc(x, y, radius, 0, Math.PI * 2)
  context.stroke()
  // The remaining time, from twelve o'clock, emptying clockwise.
  context.strokeStyle = '#ffffff'
  context.lineCap = 'butt'
  context.beginPath()
  context.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left)
  context.stroke()

  // Eye with a slash.
  const eye = 30 * unit
  context.lineWidth = 5 * unit
  context.lineCap = 'round'
  context.beginPath()
  context.moveTo(x - eye, y)
  context.quadraticCurveTo(x, y - eye * 1.15, x + eye, y)
  context.quadraticCurveTo(x, y + eye * 1.15, x - eye, y)
  context.stroke()
  context.beginPath()
  context.arc(x, y, eye * 0.34, 0, Math.PI * 2)
  context.fillStyle = '#ffffff'
  context.fill()
  context.strokeStyle = 'rgba(0, 0, 0, 0.6)'
  context.lineWidth = 11 * unit
  context.beginPath()
  context.moveTo(x - eye * 0.8, y - eye * 0.8)
  context.lineTo(x + eye * 0.8, y + eye * 0.8)
  context.stroke()
  context.strokeStyle = '#ffffff'
  context.lineWidth = 5 * unit
  context.stroke()
  context.restore()
}
