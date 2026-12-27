import type { ExtractedMatchEvents } from '../Replay/MatchEvents.ts'

/** The slot a player holds from `time` on; null once they left it. */
export type SeatChange = { time: number; slot: number | null }

/**
 * Which slot a player was in through the match. Someone who reconnects, or
 * whose place a stand-in bot takes, moves to another slot, and the old one can
 * go to somebody else.
 */
export const seatChanges = (extracted: ExtractedMatchEvents, ref: string): SeatChange[] => {
  const held: number[] = []
  const changes: SeatChange[] = []
  const note = (time: number): void => {
    // The seat taken last: when a stand-in and the player overlap, the newcomer plays on.
    const slot = held[held.length - 1] ?? null
    if (slot === (changes[changes.length - 1]?.slot ?? null)) return
    changes.push({ time, slot })
  }
  for (const event of extracted.events) {
    if (event.type === 'map-start') {
      held.length = 0
      note(event.time)
      continue
    }
    if (event.type !== 'player-update') continue
    const index = held.indexOf(event.slot)
    const holds = event.player === ref && event.name !== ''
    if (holds && index < 0) held.push(event.slot)
    else if (!holds && index >= 0) held.splice(index, 1)
    else continue
    note(event.time)
  }
  return changes
}

/** The slot at a demo time; while the player is in none, the last one they had, or else their first. */
export const seatAt = (changes: readonly SeatChange[], time: number): number | null => {
  let slot: number | null = null
  for (const change of changes) {
    if (change.slot === null) continue
    if (change.time > time && slot !== null) break
    slot = change.slot
    if (change.time > time) break
  }
  return slot
}
