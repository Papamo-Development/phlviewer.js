import type { HudContext } from './reel-hud.ts'
import type { KillIcons } from './kill-icons.ts'

/** One teammate's label: where the head is on screen and what to say. */
export type AllyTag = {
  /** Canvas pixels of the point above the head. */
  x: number
  y: number
  /** Game units from the camera. */
  distance: number
  name: string
  /** 1–100, or null when the demo does not say. */
  health: number | null
  /** HUD sprite name of the held weapon, such as `d_ak47`; null for none. */
  icon: string | null
}

const healthColor = (health: number): string =>
  health > 60 ? 'rgb(84, 227, 117)' : health > 30 ? 'rgb(242, 196, 64)' : 'rgb(250, 84, 74)'

/**
 * Draws teammate labels as the game's team HUD does: the weapon icon, the name
 * and health on one line, and a pointer down to the player. They shrink and
 * fade with distance and stay on screen through walls.
 */
export const drawAllyTags = (
  context: HudContext,
  width: number,
  height: number,
  tags: readonly AllyTag[],
  icons: KillIcons
): void => {
  if (!tags.length) return
  const base = Math.min(width, height) / 720
  context.save()
  context.textBaseline = 'middle'
  // Farthest first, so a near teammate's label lies on top.
  for (const tag of [...tags].sort((left, right) => right.distance - left.distance)) {
    const unit = base * Math.min(1.25, Math.max(0.7, 520 / Math.max(tag.distance, 1)))
    context.globalAlpha = Math.min(1, Math.max(0.45, 1.3 - tag.distance / 2600))
    const { x, y } = tag

    context.fillStyle = 'rgba(0, 0, 0, 0.6)'
    context.beginPath()
    context.moveTo(x - 6 * unit, y - 15 * unit)
    context.lineTo(x + 6 * unit, y - 15 * unit)
    context.lineTo(x, y - 5 * unit)
    context.fill()
    context.fillStyle = 'rgb(120, 190, 255)'
    context.beginPath()
    context.moveTo(x - 5 * unit, y - 14.5 * unit)
    context.lineTo(x + 5 * unit, y - 14.5 * unit)
    context.lineTo(x, y - 6.5 * unit)
    context.fill()

    context.font = `700 ${15 * unit}px Rajdhani, "Segoe UI", Arial, sans-serif`
    const status = tag.health === null ? '' : `${tag.health}%`
    const gap = status ? 5 * unit : 0
    const nameWidth = context.measureText(tag.name).width
    const statusWidth = status ? context.measureText(status).width : 0
    const left = x - (nameWidth + gap + statusWidth) / 2
    const textY = y - 27 * unit
    context.textAlign = 'left'
    context.fillStyle = 'rgba(0, 0, 0, 0.9)'
    context.fillText(tag.name, left + unit, textY + unit)
    if (status) context.fillText(status, left + nameWidth + gap + unit, textY + unit)
    context.fillStyle = 'rgb(140, 200, 255)'
    context.fillText(tag.name, left, textY)
    if (status && tag.health !== null) {
      context.fillStyle = healthColor(tag.health)
      context.fillText(status, left + nameWidth + gap, textY)
    }

    const icon = tag.icon ? icons.get(tag.icon) : undefined
    if (icon) {
      const scale = 1.1 * unit
      const iconWidth = icon.width * scale
      const iconHeight = icon.height * scale
      context.globalCompositeOperation = 'lighter'
      context.drawImage(icon.image, x - iconWidth / 2, textY - 11 * unit - iconHeight, iconWidth, iconHeight)
      context.globalCompositeOperation = 'source-over'
    }
  }
  context.restore()
}
