import type { ReplayFrameSample } from './replay-session.ts'
import type { HighlightClip, HighlightTag } from './highlight-picker.ts'
import { killIconName, type KillIcons } from './kill-icons.ts'
import { tinted } from './game-hud.ts'
import type { ConsoleText } from './hud-font.ts'
import { hudScale } from './hud-text.ts'
import { drawCrosshair, drawScope, hasCrosshair, restingCrosshair, type CrosshairLook } from './crosshair.ts'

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

type Rgb = readonly [number, number, number]
/** The game's name colours (g_ColorBlue, g_ColorRed, g_ColorGrey) and chat colour (g_ColorYellow). */
const NAME_COLORS: Record<'ct' | 'terrorist', Rgb> = { ct: [153, 204, 255], terrorist: [255, 63, 63] }
const NO_TEAM_COLOR: Rgb = [204, 204, 204]
const CHAT_COLOR: Rgb = [255, 160, 0]
/** Kill feed icons are this orange, or green for a team kill (CHudDeathNotice::Draw). */
const KILL_ICON_COLOR: Rgb = [255, 80, 0]
const TEAM_KILL_ICON_COLOR: Rgb = [10, 240, 10]
/** The kill feed starts this far down a 480 pixel tall screen, 20 pixels a line; CS 1.3 starts higher. */
const DEATH_NOTICE_TOP = 32
const LEGACY_DEATH_NOTICE_TOP = 20
/** Chat lines start this far from the left, and end 60 pixels above the bottom (CHudSayText). */
const CHAT_LEFT = 10
const CHAT_LINES = 5

/**
 * The kill feed as the game draws it: no boxes, names in the console font in
 * their team's colour, the weapon and headshot icons added to the picture,
 * everything right-aligned to the screen edge on whole HUD pixels.
 */
const drawNativeKillFeed = (
  context: HudContext,
  width: number,
  height: number,
  notices: ReplayFrameSample['deathNotices'],
  icons: KillIcons,
  text: ConsoleText
): void => {
  const scale = hudScale(height)
  const screenWidth = Math.round(width / scale)
  const write = (words: string, x: number, y: number, color: Rgb) =>
    text.face.draw(context, words, x * scale, y * scale, { color, scale, blend: text.blend, shadow: text.shadow }) / scale
  notices.slice(-4).forEach((notice, index) => {
    const y = (text.legacy ? LEGACY_DEATH_NOTICE_TOP : DEATH_NOTICE_TOP) + 2 + 20 * index
    const headshot = notice.headshot ? icons.get('d_headshot') : undefined
    // CS 1.3 shows the headshot icon in place of the weapon's.
    const weapon =
      text.legacy && headshot ? undefined : (icons.get(killIconName(notice.weapon)) ?? icons.get('d_skull'))
    // The game goes by who, not by name: killed by oneself or by the world.
    const suicide = notice.killerIndex === notice.victimIndex || notice.killerIndex === 0 || !notice.killerName
    let x = screenWidth - text.face.width(notice.victimName) - (weapon?.width ?? 0) - (headshot?.width ?? 0)
    if (!suicide) {
      x -= 5 + text.face.width(notice.killerName)
      x += 5 + write(notice.killerName, x, y, notice.killerTeam ? NAME_COLORS[notice.killerTeam] : NO_TEAM_COLOR)
    }
    const color = notice.teamKill ? TEAM_KILL_ICON_COLOR : KILL_ICON_COLOR
    context.save()
    context.globalCompositeOperation = 'lighter'
    context.globalAlpha = 1
    context.imageSmoothingEnabled = !Number.isInteger(scale)
    for (const icon of [weapon, headshot]) {
      if (!icon) continue
      context.drawImage(tinted(icon, color), x * scale, y * scale, icon.width * scale, icon.height * scale)
      x += icon.width
    }
    context.restore()
    write(notice.victimName, x, y, notice.victimTeam ? NAME_COLORS[notice.victimTeam] : NO_TEAM_COLOR)
  })
}

/**
 * Chat as the game draws it: up to five lines above the health, the sender's
 * name in the team's colour and the rest in the chat colour.
 */
export const drawChat = (
  context: HudContext,
  height: number,
  messages: ReplayFrameSample['chatMessages'],
  text: ConsoleText
): void => {
  const scale = hudScale(height)
  const screenHeight = Math.round(height / scale)
  const write = (words: string, x: number, y: number, color: Rgb) =>
    text.face.draw(context, words, x * scale, y * scale, { color, scale, blend: text.blend, shadow: text.shadow }) / scale
  const lineHeight = text.face.height
  let y = screenHeight - 60 - lineHeight * (CHAT_LINES + 1)
  for (const message of messages.slice(-CHAT_LINES)) {
    let x = CHAT_LEFT
    const at = message.senderName ? message.text.indexOf(message.senderName) : -1
    if (at >= 0) {
      if (at > 0) x += write(message.text.slice(0, at), x, y, CHAT_COLOR)
      x += write(message.senderName, x, y, message.senderTeam ? NAME_COLORS[message.senderTeam] : NO_TEAM_COLOR)
      write(message.text.slice(at + message.senderName.length), x, y, CHAT_COLOR)
    } else write(message.text, x, y, CHAT_COLOR)
    y += lineHeight
  }
}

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

/**
 * The crosshair rule and the sniper scope live in crosshair.ts; they stay
 * exported here for the code that has always taken them from this file.
 */
export { drawScope, hasCrosshair }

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
  crosshair = true,
  /** The game's own console text, to draw the kill feed as the game does; without it the feed is in boxes. */
  consoleText: ConsoleText | null = null,
  /** How the crosshair looks at this moment; without it, as for a player standing still who has not fired. */
  crosshairLook: CrosshairLook | null = null
): void => {
  const unit = Math.min(width, height) / 720
  context.save()
  context.textBaseline = 'middle'

  // The game's own crosshair, in its place and size on a 640×480 screen.
  if (crosshair) drawCrosshair(context, width, height, crosshairLook ?? restingCrosshair())

  // Kill feed, top right.
  context.font = `600 ${15 * unit}px "Segoe UI", Arial, sans-serif`
  let y = 28 * unit
  // The game's icons are 640x480 HUD art; scale them like the game does at 720p.
  const iconScale = 1.5 * unit
  const gapWidth = 6 * unit
  if (consoleText) drawNativeKillFeed(context, width, height, sample.deathNotices, icons, consoleText)
  for (const notice of consoleText ? [] : sample.deathNotices.slice(-5)) {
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
