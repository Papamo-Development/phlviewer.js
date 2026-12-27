import type {
  ExtractedMatchEvents,
  MatchEvent,
  MatchTeam,
  ScoreSample
} from '../Replay/MatchEvents.ts'
import { seatChanges } from './player-seat.ts'
import type { HighlightInput, HighlightRound, HighlightTeam } from './highlight-picker.ts'

const asTeam = (team: MatchTeam): HighlightTeam | null => team ?? null

/** The win is sent with the round's end; the score up to this long before it is the one the round was played at. */
const WIN_MARGIN = 0.5

/**
 * Rounds won by either team before a round, from the score the server sent. It
 * is read near the round's end: a match going live resets the score seconds
 * into its first round, and a side switch can show 0-0 for a moment.
 */
const roundsPlayed = (scores: readonly ScoreSample[], start: number, end: number): number => {
  const until = Math.max(start, end - WIN_MARGIN)
  let played = 0
  for (const sample of scores) {
    if (sample.time > until) break
    played = sample.ct + sample.terrorist
  }
  return played
}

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
  // By slot: a player and the stand-in for them can both be there for a moment.
  const sides = new Map<number, HighlightTeam | null>()
  const rounds: HighlightRound[] = []
  let open: HighlightRound | null = null

  const sizes = (): HighlightRound['sizes'] => {
    const counted = { ct: 0, terrorist: 0 }
    for (const side of sides.values()) if (side) counted[side] += 1
    return counted
  }

  for (const event of events as MatchEvent[]) {
    if (event.type === 'player-update') sides.set(event.slot, asTeam(event.team))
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
      if (event.victimTeam) sides.set(event.victimSlot, event.victimTeam)
      if (event.killer && event.killerTeam) sides.set(event.killerSlot, event.killerTeam)
    }
  }
  if (open) rounds.push(open)
  const scores = extracted.scores ?? []
  if (scores.some((sample) => sample.ct + sample.terrorist > 0)) {
    for (const round of rounds) round.played = roundsPlayed(scores, round.startTime, round.endTime)
  }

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
/**
 * The name each player ended the demo with. A player's `names` lists every
 * name once in order of first use, so its last entry is wrong for someone who
 * tried another name and went back.
 */
const currentNames = (extracted: ExtractedMatchEvents): Map<string, string> => {
  const names = new Map<string, string>()
  for (const event of extracted.events) {
    if (event.type !== 'player-update' || !event.name) continue
    // A stand-in bot's name is only the player's when they never had one of their own.
    const known = names.get(event.player)
    if (STAND_IN_NAME.test(event.name) && known && !STAND_IN_NAME.test(known)) continue
    names.set(event.player, event.name)
  }
  return names
}

const STAND_IN_NAME = / \[sub\]$|^16C_(?:SUB|FILLER)_\d+$/
/** What the server calls a bot in the moment before it gives it a name. */
const UNNAMED_BOT = /^16C_(?:SUB|FILLER)_\d+$/
/** A bot that kept such a name for this many seconds did play. */
const UNNAMED_BOT_TIME = 30

/**
 * The team each player was on at a demo time, or first joined after it. A
 * player's `teams` lists each team once in order of first use, so its last
 * entry is wrong for someone the server moved to the other team and back
 * while it set the match up.
 */
const teamsAt = (extracted: ExtractedMatchEvents, time: number): Map<string, 'ct' | 'terrorist'> => {
  const teams = new Map<string, 'ct' | 'terrorist'>()
  for (const event of extracted.events) {
    if (event.type !== 'player-update' || !event.team) continue
    if (event.time <= time || !teams.has(event.player)) teams.set(event.player, event.team)
  }
  return teams
}

/** The reference a player goes by now, for one they had before they were recognised. */
export const currentRef = (extracted: ExtractedMatchEvents, ref: string): string =>
  extracted.players.find((player) => player.ref === ref || player.aliases?.includes(ref))?.ref ?? ref

export const describePlayer = (
  extracted: ExtractedMatchEvents,
  ref: string
): { name: string; slot: number | null } => {
  ref = currentRef(extracted, ref)
  const player = extracted.players.find((candidate) => candidate.ref === ref)
  return {
    name: currentNames(extracted).get(ref) ?? player?.names[player.names.length - 1] ?? ref,
    slot: player?.slots[player.slots.length - 1] ?? null
  }
}

/** A player a reel can follow, for a page's player list. */
export type ReelRosterPlayer = {
  /** Reference to pass as the reel's `player`. */
  ref: string
  /** The name the player ended the match with. */
  name: string
  /** Every name the player used, such as a Steam name and an account name. */
  names: string[]
  steamId64: string | null
  team: 'ct' | 'terrorist' | null
  /** Named like a stock bot ("BOT ..."); servers that give bots plain names are not detected. */
  bot: boolean
}

/** A bot that left, or joined its player's record, before the server named it. */
const neverNamed = (extracted: ExtractedMatchEvents, ref: string, names: readonly string[]): boolean => {
  if (!names.every((name) => !name || UNNAMED_BOT.test(name))) return false
  let held = 0
  let since: number | null = null
  for (const change of seatChanges(extracted, ref)) {
    if (since !== null) held += change.time - since
    since = change.slot === null ? null : change.time
  }
  const end = extracted.events[extracted.events.length - 1]?.time ?? 0
  if (since !== null) held += end - since
  return held < UNNAMED_BOT_TIME
}

/** Everyone who held a player slot with a name, in roster order, on their team at `time` (the end when not given). */
export const reelRoster = (extracted: ExtractedMatchEvents, time = Number.POSITIVE_INFINITY): ReelRosterPlayer[] => {
  const current = currentNames(extracted)
  const teams = teamsAt(extracted, time)
  return extracted.players
    .filter((player) => player.slots.length > 0 && player.names.some((name) => name) && !neverNamed(extracted, player.ref, player.names))
    .map((player) => {
      const names = player.names.filter((name) => name)
      const name = current.get(player.ref) ?? names[names.length - 1]
      return {
        ref: player.ref,
        name,
        names,
        steamId64: player.steamId64,
        team: teams.get(player.ref) ?? player.teams[player.teams.length - 1] ?? null,
        bot: /^BOT\s/.test(name)
      }
    })
}

/**
 * Who to follow when nobody was asked for and the match has no MVP: a player
 * with a Steam identity, then anyone not named like a bot, then anyone.
 */
export const defaultReelPlayer = (roster: readonly ReelRosterPlayer[]): string | null =>
  (roster.find((player) => player.steamId64) ?? roster.find((player) => !player.bot) ?? roster[0])?.ref ?? null

/**
 * The roster player known by one of `names` (an account or in-game name),
 * ignoring case; the first name that matches anyone wins. A name also matches
 * behind a clan tag, as in "[TAG] name".
 */
export const findReelPlayer = (roster: readonly ReelRosterPlayer[], names: readonly string[]): string | null => {
  const fold = (value: string): string => value.trim().toLowerCase()
  for (const wanted of names.map(fold).filter((name) => name)) {
    const exact = roster.find((player) => player.names.some((name) => fold(name) === wanted))
    if (exact) return exact.ref
    const tagged = roster.find((player) => !player.bot && player.names.some((name) => fold(name).endsWith(` ${wanted}`) || fold(name).endsWith(`]${wanted}`)))
    if (tagged) return tagged.ref
  }
  return null
}
