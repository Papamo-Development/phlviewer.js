import type { HudContext } from './reel-hud.ts'
import type { KillIcons } from './kill-icons.ts'

/** One teammate's label: where the head is on screen and what to say. */
export type AllyTag = {
  /** Canvas pixels of the point at the top of the head. */
  x: number
  y: number
  /** Game units in front of the camera. */
  depth: number
  name: string
  /** 1–100, or null when the demo does not say. */
  health: number | null
  /** HUD sprite name of the held weapon, such as `d_ak47`; null for none. */
  icon: string | null
}

// The label copies the game client's team HUD (the launcher's native overlay):
// the same reference frame, scale and fade by depth, offsets, colours and font.
const REFERENCE_WIDTH = 960
const REFERENCE_HEIGHT = 540

/** Label size in percent for a teammate `depth` units ahead: 80 close up, 30 far away. */
export const allyTagScale = (depth: number): number => {
  if (!Number.isFinite(depth) || depth <= 0) return 35
  const base = 35 + 45 / (1 + Math.max(depth - 120, 0) / 250)
  return Math.min(80, Math.max(30, Math.round(80 - (80 - base) * 1.3)))
}

/** Full strength up to 1950 units, then a smooth fade to nothing at 5400. */
export const allyTagOpacity = (depth: number): number => {
  if (!Number.isFinite(depth)) return 0
  const t = Math.min(1, Math.max(0, (depth - 1950) / 3450))
  return 1 - t * t * (3 - 2 * t)
}

const healthColor = (health: number): string =>
  health > 60 ? 'rgb(84, 227, 117)' : health > 30 ? 'rgb(242, 196, 64)' : 'rgb(250, 84, 74)'

const FONT = 'Rajdhani, "Segoe UI", Arial, sans-serif'

/**
 * Draws teammate labels as the game does: the weapon icon, the name, the
 * health below it coloured by how much is left, and a pointer down to the
 * player. They shrink and fade with distance and show through walls.
 */
export const drawAllyTags = (
  context: HudContext,
  width: number,
  height: number,
  tags: readonly AllyTag[],
  icons: KillIcons
): void => {
  if (!tags.length) return
  const viewport = Math.min(width / REFERENCE_WIDTH, height / REFERENCE_HEIGHT)
  context.save()
  context.textBaseline = 'alphabetic'
  context.textAlign = 'center'
  // Farthest first, so a near teammate's label lies on top.
  for (const tag of [...tags].sort((left, right) => right.depth - left.depth)) {
    const opacity = allyTagOpacity(tag.depth)
    if (opacity <= 0.01) continue
    const unit = Math.max((allyTagScale(tag.depth) / 100) * viewport * 2, 0.55)
    const statusUnit = unit * 0.8
    const { x, y } = tag
    const nameY = y - 19 * unit
    const statusY = y - 14 * unit + 4 * statusUnit
    const status = tag.health === null ? '' : `${tag.health}%`

    // A dark copy one step down and right keeps the letters legible on the map.
    context.globalCompositeOperation = 'source-over'
    context.globalAlpha = opacity * 0.9
    context.fillStyle = '#000000'
    context.font = `600 ${8 * unit}px ${FONT}`
    context.fillText(tag.name, x + unit, nameY + unit)
    context.font = `600 ${8 * statusUnit}px ${FONT}`
    if (status) context.fillText(status, x + statusUnit, statusY + statusUnit)

    // The game adds the label's colours to the picture.
    context.globalCompositeOperation = 'lighter'
    context.globalAlpha = opacity
    context.font = `600 ${8 * unit}px ${FONT}`
    context.fillStyle = 'rgb(166, 232, 209)'
    context.fillText(tag.name, x, nameY)
    if (status && tag.health !== null) {
      context.font = `600 ${8 * statusUnit}px ${FONT}`
      context.fillStyle = healthColor(tag.health)
      context.fillText(status, x, statusY)
    }
    context.fillStyle = 'rgb(242, 252, 247)'
    context.beginPath()
    context.moveTo(x - 3 * unit, y - 8.375 * unit)
    context.lineTo(x + 3 * unit, y - 8.375 * unit)
    context.lineTo(x, y - 4.625 * unit)
    context.fill()

    const icon = tag.icon ? icons.get(tag.icon) : undefined
    if (icon) {
      const iconHeight = 10 * unit
      const iconWidth = Math.min((icon.width / icon.height) * iconHeight, 45 * unit)
      context.drawImage(icon.image, x - iconWidth / 2, y - 28 * unit - iconHeight, iconWidth, iconHeight)
    }
  }
  context.restore()
}
