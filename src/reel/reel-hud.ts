import type { ReplayFrameSample } from './replay-session.ts'
import type { HighlightClip, HighlightTag } from './highlight-picker.ts'
import { killIconName, type KillIcons } from './kill-icons.ts'

export type HudContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

export type HudClipInfo = {
  /** The highlight on screen; null while browsing the match outside the clips. */
  clip: HighlightClip | null
  /** Round number as players count it. */
  roundLabel: number
  playerName: string
  /** 1-based position of this clip in the reel, and the reel length. */
  index: number
  total: number
}

const TEAM_COLORS = { ct: '#9acdff', terrorist: '#ff3f3f' } as const

const TAG_LABELS: Record<HighlightTag, string> = {
  ace: 'ACE',
  '4k': '4K',
  '3k': '3K',
  '2k': 'DOUBLE KILL',
  clutch: 'CLUTCH',
  knife: 'KNIFE',
  headshots: 'ALL HEADSHOTS',
  opening: 'OPENING KILL'
}

/** Title for a clip, such as "1v3 CLUTCH · 3K". */
export const clipTitle = (clip: HighlightClip): string => {
  const labels = clip.tags.map((tag) =>
    tag === 'clutch' ? `1v${clip.clutchAgainst} CLUTCH` : TAG_LABELS[tag]
  )
  return labels.slice(0, 2).join(' · ') || `${clip.killTimes.length} KILL${clip.killTimes.length > 1 ? 'S' : ''}`
}

/** Weapons the game gives no crosshair: the player aims them through the scope. */
const SCOPED_WEAPONS = new Set(['awp', 'scout', 'g3sg1', 'sg550'])
export const hasCrosshair = (weapon: string | null): boolean => !weapon || !SCOPED_WEAPONS.has(weapon)

/**
 * The sniper scope: black around a round lens as tall as the picture, with a
 * thin line across and down the middle. Draw it under the HUD numbers, as
 * the game does.
 */
export const drawScope = (context: HudContext, width: number, height: number): void => {
  const cx = width / 2
  const cy = height / 2
  const radius = Math.min(width, height) / 2
  context.save()
  context.fillStyle = '#000'
  context.beginPath()
  context.rect(0, 0, width, height)
  context.arc(cx, cy, radius, 0, Math.PI * 2, true)
  context.fill('evenodd')
  const line = Math.max(1, Math.round(Math.min(width, height) / 720))
  context.fillRect(0, cy - line / 2, width, line)
  context.fillRect(cx - line / 2, 0, line, height)
  context.restore()
}

/**
 * Draws the reel overlay. Everything is painted into the output canvas so the
 * exported video carries it; nothing is HTML on top. Sizes scale with the
 * shorter side so 16:9 and 9:16 outputs look alike.
 */
export const drawHud = (
  context: HudContext,
  width: number,
  height: number,
  sample: ReplayFrameSample,
  info: HudClipInfo,
  watermark: string,
  icons: KillIcons = new Map(),
  /** False leaves out the title card and the corner text; the crosshair and kill feed stay. */
  labels = true,
  /** False when the picture is not through the player's eyes. */
  crosshair = true
): void => {
  const unit = Math.min(width, height) / 720
  context.save()
  context.textBaseline = 'middle'

  // Crosshair, like the default CS one.
  if (crosshair) {
    const cx = width / 2
    const cy = height / 2
    context.fillStyle = 'rgba(50, 250, 50, 0.9)'
    const gap = 5 * unit
    const size = 7 * unit
    const thickness = Math.max(1, Math.round(1.5 * unit))
    context.fillRect(cx - gap - size, cy - thickness / 2, size, thickness)
    context.fillRect(cx + gap, cy - thickness / 2, size, thickness)
    context.fillRect(cx - thickness / 2, cy - gap - size, thickness, size)
    context.fillRect(cx - thickness / 2, cy + gap, thickness, size)
  }

  // Kill feed, top right.
  context.font = `600 ${15 * unit}px "Segoe UI", Arial, sans-serif`
  let y = 28 * unit
  // The game's icons are 640x480 HUD art; scale them like the game does at 720p.
  const iconScale = 1.5 * unit
  const gapWidth = 6 * unit
  for (const notice of sample.deathNotices.slice(-5)) {
    type Part = { text: string; color: string } | { icon: { image: CanvasImageSource; width: number; height: number } }
    const parts: Part[] = []
    if (notice.killerName) parts.push({ text: notice.killerName, color: TEAM_COLORS[notice.killerTeam ?? 'ct'] })
    const weaponIcon = icons.get(killIconName(notice.weapon))
    const headshotIcon = notice.headshot ? icons.get('d_headshot') : undefined
    if (weaponIcon) parts.push({ icon: weaponIcon })
    else parts.push({ text: `[${notice.weapon}]`, color: '#ffffff' })
    if (headshotIcon) parts.push({ icon: headshotIcon })
    else if (notice.headshot) parts.push({ text: '[HS]', color: '#ffffff' })
    parts.push({ text: notice.victimName, color: TEAM_COLORS[notice.victimTeam ?? 'terrorist'] })

    const widths = parts.map((part) =>
      'icon' in part ? part.icon.width * iconScale : context.measureText(part.text).width
    )
    const total = widths.reduce((sum, value) => sum + value, 0) + gapWidth * (parts.length - 1)
    let x = width - 20 * unit - total
    const highlighted = notice.killerName === info.playerName
    context.fillStyle = highlighted ? 'rgba(160, 20, 20, 0.55)' : 'rgba(0, 0, 0, 0.45)'
    context.fillRect(x - 8 * unit, y - 14 * unit, total + 16 * unit, 28 * unit)
    parts.forEach((part, index) => {
      if ('icon' in part) {
        const iconHeight = part.icon.height * iconScale
        context.globalCompositeOperation = 'lighter'
        context.drawImage(part.icon.image, x, y - iconHeight / 2, widths[index], iconHeight)
        context.globalCompositeOperation = 'source-over'
      } else {
        context.fillStyle = part.color
        context.fillText(part.text, x, y)
      }
      x += widths[index] + gapWidth
    })
    y += 34 * unit
  }

  if (!labels) {
    context.restore()
    return
  }

  // Title card for the first seconds of the clip, then a small corner label.
  const elapsed = info.clip ? sample.time - info.clip.startTime : Infinity
  const title = info.clip ? clipTitle(info.clip) : `Round ${info.roundLabel}`
  const fade = elapsed < 2.5 ? 1 : Math.max(0, 1 - (elapsed - 2.5) / 0.5)
  if (fade > 0) {
    context.globalAlpha = fade
    context.textAlign = 'center'
    context.fillStyle = 'rgba(0, 0, 0, 0.55)'
    context.fillRect(0, height * 0.72 - 42 * unit, width, 84 * unit)
    context.fillStyle = '#ffffff'
    context.font = `800 ${34 * unit}px "Segoe UI", Arial, sans-serif`
    context.fillText(title, width / 2, height * 0.72 - 12 * unit)
    context.font = `500 ${17 * unit}px "Segoe UI", Arial, sans-serif`
    context.fillStyle = 'rgba(255, 255, 255, 0.85)'
    context.fillText(`${info.playerName} · Round ${info.roundLabel}`, width / 2, height * 0.72 + 22 * unit)
    context.globalAlpha = 1
  }

  // Player and clip, top left, clear of the game HUD along the bottom.
  context.textAlign = 'left'
  context.font = `700 ${15 * unit}px "Segoe UI", Arial, sans-serif`
  context.fillStyle = 'rgba(255, 255, 255, 0.9)'
  context.fillText(`${info.playerName}`, 20 * unit, 26 * unit)
  context.font = `500 ${13 * unit}px "Segoe UI", Arial, sans-serif`
  context.fillStyle = 'rgba(255, 255, 255, 0.7)'
  context.fillText(info.clip ? `${title} · ${info.index}/${info.total}` : title, 20 * unit, 46 * unit)
  context.font = `700 ${12 * unit}px "Segoe UI", Arial, sans-serif`
  context.fillStyle = 'rgba(255, 255, 255, 0.5)'
  context.fillText(watermark, 20 * unit, 66 * unit)
  context.restore()
}
