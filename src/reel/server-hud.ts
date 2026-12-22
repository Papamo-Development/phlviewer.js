import type { ServerClockSample } from '../Replay/MatchEvents.ts'
import type { HudOverrides } from './highlight-reel.ts'

/**
 * One line of the match server's HUD log: a player's money and armor at a
 * server game time, written whenever either changes. HLTV demos carry neither.
 */
export type ServerHudRow = {
  /** `get_gametime()` on the match server. */
  time: number
  /** The player's entity index, the same slot the demo uses. */
  slot: number
  money: number
  armor: number
  helmet: boolean
}

const MAX_ROWS = 200_000

/**
 * Reads the log: one row per line, tab-separated
 * `time slot money armor helmet`. Lines that do not parse are skipped.
 */
export const parseServerHudLog = (text: string): ServerHudRow[] => {
  const rows: ServerHudRow[] = []
  for (const line of text.split(/\r?\n/)) {
    if (rows.length >= MAX_ROWS) break
    const [time, slot, money, armor, helmet] = line.split('\t').map(Number)
    if (![time, slot, money, armor, helmet].every(Number.isFinite)) continue
    if (slot < 1 || slot > 32 || money < 0 || armor < 0) continue
    rows.push({ time, slot, money: Math.round(money), armor: Math.round(armor), helmet: helmet === 1 })
  }
  return rows
}

/**
 * The demo time of a server game time. The two clocks drift apart by a few
 * percent over a match, so this interpolates between the nearest samples
 * instead of using one offset. Null when the time is outside the demo.
 */
export const demoTimeOfServerTime = (clock: ServerClockSample[], serverTime: number): number | null => {
  if (!clock.length) return null
  // The server clock restarts on a map change; the match is the last map.
  const lastMap = clock[clock.length - 1].mapIndex
  const samples = clock.filter((sample) => sample.mapIndex === lastMap)
  const first = samples[0]
  const last = samples[samples.length - 1]
  if (serverTime < first.serverTime - 1 || serverTime > last.serverTime + 1) return null
  let low = 0
  let high = samples.length - 1
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (samples[middle].serverTime <= serverTime) low = middle
    else high = middle
  }
  const a = samples[low]
  const b = samples[high]
  if (b.serverTime === a.serverTime) return a.demoTime
  const t = Math.min(1, Math.max(0, (serverTime - a.serverTime) / (b.serverTime - a.serverTime)))
  return a.demoTime + t * (b.demoTime - a.demoTime)
}

/**
 * HUD values for one player from the server log: the last row at or before
 * each demo time. Null before the player's first row.
 */
export const serverHudOverrides = (
  rows: ServerHudRow[],
  clock: ServerClockSample[],
  slot: number
): ((demoTime: number) => HudOverrides | null) | null => {
  const placed = rows
    .filter((row) => row.slot === slot)
    .map((row) => ({ row, demoTime: demoTimeOfServerTime(clock, row.time) }))
    .filter((entry): entry is { row: ServerHudRow; demoTime: number } => entry.demoTime !== null)
    .sort((a, b) => a.demoTime - b.demoTime)
  if (!placed.length) return null
  return (demoTime) => {
    let low = -1
    let high = placed.length
    while (high - low > 1) {
      const middle = (low + high) >> 1
      if (placed[middle].demoTime <= demoTime) low = middle
      else high = middle
    }
    if (low < 0) return null
    const { money, armor, helmet } = placed[low].row
    return { money, armor, helmet: helmet && armor > 0 }
  }
}
