import type { HudContext } from './reel-hud.ts'
import type { KillIcons } from './kill-icons.ts'
import { drawRadar, type Radar } from './radar.ts'

export type SpectatorTeam = 'ct' | 'terrorist'

export type SpectatorPlayer = {
  /** Reference to follow this player with; null when the demo does not identify them. */
  ref: string | null
  name: string
  team: SpectatorTeam
  alive: boolean
  /** 0–100; null when the demo does not say. */
  health: number | null
  /** 0–100; absent when no server HUD log was recorded. */
  armor?: number | null
  kills: number
  deaths: number
  /** Null when the match server recorded no assists. */
  assists: number | null
  /** HUD sprite name of the held weapon, such as `d_ak47`. */
  icon: string | null
  followed: boolean
  /** World position and facing, for the radar; null while not in the demo frame. */
  position: { x: number; y: number; yaw: number } | null
}

/** Where a player's row was drawn, so a page can tell which one was clicked. */
export type SpectatorRow = { ref: string; x: number; y: number; width: number; height: number }

export type SpectatorHudData = {
  /** Playback time, so the low-health blink also pauses, seeks and exports correctly. */
  time?: number
  players: readonly SpectatorPlayer[]
  score: { ct: number; terrorist: number }
  /** The round's number as counted for the match; null outside a round. */
  round: number | null
  /** Seconds left in the round; null when unknown. */
  timeLeft: number | null
  bombPlanted: boolean
  /** Text for the round line, such as "Round 5". */
  roundText: string
  /** False in a free camera, where nobody is being watched. */
  showFollowed: boolean
}

const COLORS: Record<SpectatorTeam, { solid: string }> = {
  ct: { solid: 'rgb(42, 104, 232)' },
  terrorist: { solid: 'rgb(226, 52, 40)' }
}
const PANEL = 'rgba(18, 20, 24, 0.86)'
const FONT = 'Rajdhani, "Segoe UI", Arial, sans-serif'
const HEALTH_HEIGHT = 7
const ARMOR_HEIGHT = 3
const ARMOR_GAP = 1
const ROW_HEIGHT = 28 + HEALTH_HEIGHT + ARMOR_GAP + ARMOR_HEIGHT
const ARMOR_COLOR = 'rgb(196, 211, 228)'

/** One blink a second at or below the game's low-health threshold. */
const healthAlpha = (health: number, time: number): number =>
  health > 0 && health <= 25 ? 0.3 + 0.7 * (0.5 + 0.5 * Math.cos(time * Math.PI * 2)) : 1

const clock = (seconds: number): string => {
  const whole = Math.max(0, Math.ceil(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

const fitText = (context: HudContext, text: string, maxWidth: number): string => {
  if (context.measureText(text).width <= maxWidth) return text
  let cut = text
  while (cut.length > 1 && context.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1)
  return `${cut}…`
}

const drawRow = (
  context: HudContext,
  player: SpectatorPlayer,
  x: number,
  y: number,
  width: number,
  unit: number,
  rightSide: boolean,
  icons: KillIcons,
  time: number
): void => {
  const top = 28 * unit
  const strip = HEALTH_HEIGHT * unit
  const color = COLORS[player.team]
  context.globalAlpha = player.alive ? 1 : 0.5
  // Keep lost health neutral: only the remaining health carries the team color.
  context.fillStyle = PANEL
  context.fillRect(x, y, width, ROW_HEIGHT * unit)
  const health = player.alive ? (player.health ?? 100) : 0
  const filled = (width * Math.min(Math.max(health, 0), 100)) / 100
  context.globalAlpha *= healthAlpha(health, time)
  context.fillStyle = color.solid
  context.fillRect(rightSide ? x + width - filled : x, y + top, filled, strip)
  context.globalAlpha = player.alive ? 1 : 0.5
  const armor = player.alive ? (player.armor ?? 0) : 0
  const armored = (width * Math.min(Math.max(armor, 0), 100)) / 100
  context.fillStyle = ARMOR_COLOR
  context.fillRect(rightSide ? x + width - armored : x, y + top + strip + ARMOR_GAP * unit, armored, ARMOR_HEIGHT * unit)
  if (player.followed) {
    context.strokeStyle = '#ffffff'
    context.lineWidth = Math.max(1, unit)
    context.strokeRect(x + 0.5, y + 0.5, width - 1, ROW_HEIGHT * unit - 1)
  }

  const pad = 8 * unit
  const numberWidth = 40 * unit
  context.textBaseline = 'middle'
  context.fillStyle = '#ffffff'
  context.font = `700 ${16 * unit}px ${FONT}`
  context.textAlign = rightSide ? 'left' : 'right'
  context.fillText(String(Math.round(health)), rightSide ? x + pad : x + width - pad, y + 10 * unit)
  context.font = `700 ${13 * unit}px ${FONT}`
  context.textAlign = 'center'
  const nameCentre = rightSide ? x + numberWidth + (width - numberWidth) / 2 : x + (width - numberWidth) / 2
  context.fillText(fitText(context, player.name.toUpperCase(), width - numberWidth - pad * 2), nameCentre, y + 9 * unit)
  context.font = `600 ${10 * unit}px ${FONT}`
  context.fillStyle = 'rgba(255, 255, 255, 0.72)'
  // Kills, assists, deaths; assists are left out when the match server recorded none.
  const tally =
    player.assists === null
      ? `K ${player.kills}   D ${player.deaths}`
      : `K ${player.kills}   A ${player.assists}   D ${player.deaths}`
  context.fillText(tally, nameCentre, y + 21 * unit)

  const icon = player.alive && player.icon ? icons.get(player.icon) : undefined
  if (icon) {
    const iconHeight = 9 * unit
    const iconWidth = Math.min((icon.width / icon.height) * iconHeight, numberWidth - pad)
    const left = rightSide ? x + pad : x + width - pad - iconWidth
    context.globalCompositeOperation = 'lighter'
    context.drawImage(icon.image, left, y + top - iconHeight - unit, iconWidth, iconHeight)
    context.globalCompositeOperation = 'source-over'
  }
  context.globalAlpha = 1
}

/**
 * The observer's HUD, as match broadcasts show it: the score and round clock
 * on top, a radar, both teams down the sides with health, kills, deaths and
 * weapon, and the watched player's name and health at the bottom.
 */
export const drawSpectatorHud = (
  context: HudContext,
  width: number,
  height: number,
  data: SpectatorHudData,
  icons: KillIcons,
  radar: Radar | null
): SpectatorRow[] => {
  const rows: SpectatorRow[] = []
  const unit = Math.min(width, height) / 720
  context.save()

  // Score bar.
  const barWidth = 520 * unit
  const barHeight = 34 * unit
  const barLeft = (width - barWidth) / 2
  const barTop = 6 * unit
  const middle = 120 * unit
  const wing = (barWidth - middle) / 2
  const blue = context.createLinearGradient(barLeft, 0, barLeft + wing, 0)
  blue.addColorStop(0, COLORS.ct.solid)
  blue.addColorStop(1, 'rgba(18, 20, 24, 0.9)')
  context.fillStyle = blue
  context.fillRect(barLeft, barTop, wing, barHeight)
  const red = context.createLinearGradient(barLeft + wing + middle, 0, barLeft + barWidth, 0)
  red.addColorStop(0, 'rgba(18, 20, 24, 0.9)')
  red.addColorStop(1, COLORS.terrorist.solid)
  context.fillStyle = red
  context.fillRect(barLeft + wing + middle, barTop, wing, barHeight)
  context.fillStyle = 'rgba(10, 11, 14, 0.94)'
  context.fillRect(barLeft + wing, barTop, middle, barHeight)
  context.textBaseline = 'middle'
  context.textAlign = 'center'
  context.fillStyle = '#ffffff'
  context.font = `700 ${13 * unit}px ${FONT}`
  context.fillText('COUNTER-TERRORISTS', barLeft + wing * 0.42, barTop + barHeight / 2, wing * 0.72)
  context.fillText('TERRORISTS', barLeft + wing + middle + wing * 0.58, barTop + barHeight / 2, wing * 0.72)
  context.font = `700 ${24 * unit}px ${FONT}`
  context.fillStyle = 'rgb(96, 150, 255)'
  context.fillText(String(data.score.ct), barLeft + wing - 22 * unit, barTop + barHeight / 2 + unit)
  context.fillStyle = 'rgb(255, 96, 84)'
  context.fillText(String(data.score.terrorist), barLeft + wing + middle + 22 * unit, barTop + barHeight / 2 + unit)
  context.fillStyle = 'rgba(255, 255, 255, 0.8)'
  context.font = `700 ${9 * unit}px ${FONT}`
  context.fillText(data.roundText.toUpperCase(), width / 2, barTop + 9 * unit)
  context.fillStyle = data.bombPlanted ? 'rgb(255, 96, 84)' : '#ffffff'
  context.font = `700 ${16 * unit}px ${FONT}`
  context.fillText(data.timeLeft === null ? '–:––' : clock(data.timeLeft), width / 2, barTop + 23 * unit)

  // Radar, top left.
  drawRadar(
    context,
    8 * unit,
    8 * unit,
    200 * unit,
    radar,
    data.players.flatMap((player) =>
      player.alive && player.position
        ? [{ ...player.position, color: COLORS[player.team].solid, followed: player.followed }]
        : []
    ),
    unit
  )

  // Teams down the sides, from the bottom up.
  const rowWidth = 205 * unit
  const rowHeight = ROW_HEIGHT * unit
  const gap = 5 * unit
  for (const team of ['ct', 'terrorist'] as const) {
    const players = data.players.filter((player) => player.team === team)
    const rightSide = team === 'terrorist'
    const startY = height - 44 * unit - players.length * (rowHeight + gap)
    players.forEach((player, index) => {
      const x = rightSide ? width - rowWidth : 0
      const y = startY + index * (rowHeight + gap)
      drawRow(context, player, x, y, rowWidth, unit, rightSide, icons, data.time ?? 0)
      if (player.ref) rows.push({ ref: player.ref, x, y, width: rowWidth, height: rowHeight })
    })
  }

  // The watched player.
  const followed = data.showFollowed ? data.players.find((player) => player.followed) : undefined
  if (followed) {
    const boxWidth = 290 * unit
    const boxHeight = 24 * unit
    const left = (width - boxWidth) / 2
    const top = height - 150 * unit
    const health = followed.alive ? (followed.health ?? 100) : 0
    context.fillStyle = PANEL
    context.fillRect(left, top, boxWidth, boxHeight + 4 * unit)
    context.globalAlpha = healthAlpha(health, data.time ?? 0)
    context.fillStyle = COLORS[followed.team].solid
    context.fillRect(left, top + boxHeight, (boxWidth * Math.min(Math.max(health, 0), 100)) / 100, 2 * unit)
    context.globalAlpha = 1
    context.fillStyle = ARMOR_COLOR
    const armor = followed.alive ? (followed.armor ?? 0) : 0
    context.fillRect(left, top + boxHeight + 3 * unit, (boxWidth * Math.min(Math.max(armor, 0), 100)) / 100, unit)
    context.fillStyle = '#ffffff'
    context.textAlign = 'left'
    context.font = `700 ${16 * unit}px ${FONT}`
    context.fillText(String(Math.round(health)), left + 8 * unit, top + boxHeight / 2 + unit)
    context.textAlign = 'center'
    context.font = `700 ${14 * unit}px ${FONT}`
    context.fillText(fitText(context, followed.name.toUpperCase(), boxWidth - 100 * unit), width / 2, top + boxHeight / 2 + unit)
  }
  context.restore()
  return rows
}
