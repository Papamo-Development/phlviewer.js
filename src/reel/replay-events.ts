import type {
  ExtractedMatchEvents,
  MatchEvent,
  MatchTeam
} from '../Replay/MatchEvents.ts'
import type { HighlightInput, HighlightRound, HighlightTeam } from './highlight-picker.ts'

const asTeam = (team: MatchTeam): HighlightTeam | null => team ?? null

/**
 * Turns the parser's match events into highlight input. Round sizes come from
 * each player's last known side when the round started; spectators and
 * unassigned players are not counted.
 */
export const toHighlightInput = (
  extracted: ExtractedMatchEvents,
  replayLength: number
): HighlightInput => {
  const events = [...extracted.events].sort((a, b) => a.time - b.time)
  const sides = new Map<string, HighlightTeam | null>()
  const rounds: HighlightRound[] = []
  let open: HighlightRound | null = null

  const sizes = (): HighlightRound['sizes'] => {
    const counted = { ct: 0, terrorist: 0 }
    for (const side of sides.values()) if (side) counted[side] += 1
    return counted
  }

  for (const event of events as MatchEvent[]) {
    if (event.type === 'player-update') sides.set(event.player, asTeam(event.team))
    else if (event.type === 'round-start') {
      if (open) rounds.push({ ...open, endTime: event.time })
      open = {
        round: event.round,
        startTime: event.time,
        endTime: replayLength,
        winner: null,
        sizes: sizes()
      }
    } else if (event.type === 'round-end' && open && open.round === event.round) {
      rounds.push({ ...open, endTime: event.time, winner: asTeam(event.winner) })
      open = null
    } else if (event.type === 'kill' && event.victim) {
      // A death proves which side the victim played in this round.
      if (event.victimTeam) sides.set(event.victim, event.victimTeam)
      if (event.killer && event.killerTeam) sides.set(event.killer, event.killerTeam)
    }
  }
  if (open) rounds.push(open)

  const kills = events.flatMap((event) =>
    event.type === 'kill'
      ? [
          {
            time: event.time,
            round: event.round,
            killer: event.killer,
            victim: event.victim,
            killerTeam: asTeam(event.killerTeam),
            victimTeam: asTeam(event.victimTeam),
            weapon: event.weapon,
            headshot: event.headshot,
            teamKill: event.teamKill,
            suicide: event.suicide,
            world: event.world
          }
        ]
      : []
  )
  return { kills, rounds }
}

/** Display name and entity slot of a player reference, from the parser's roster. */
export const describePlayer = (
  extracted: ExtractedMatchEvents,
  ref: string
): { name: string; slot: number | null } => {
  const player = extracted.players.find((candidate) => candidate.ref === ref)
  return {
    name: player?.names[player.names.length - 1] ?? ref,
    slot: player?.slots[player.slots.length - 1] ?? null
  }
}
