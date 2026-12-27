import type { HighlightInput, HighlightTeam } from './highlight-picker.ts'
import { englishReelText, type ReelText } from './text.ts'

export type TimelineRound = {
  /** The parser's round number. */
  round: number
  /** Round number as players count it: the score's, or else counted with warmup and restart stubs left out. */
  label: number
  start: number
  /** When the next round begins: a decided round plays on until the restart. */
  end: number
  winner: HighlightTeam | null
}

/** `report` is a moment someone flagged for review; the embedding page adds these to a timeline's markers. */
export type TimelineMarkerKind = 'kill' | 'death' | 'bomb-planted' | 'bomb-defused' | 'bomb-exploded' | 'report'

export type TimelineMarker = {
  time: number
  kind: TimelineMarkerKind
  /** Tooltip text, such as "Round 5 · killed cactus (ak47, headshot)". */
  text: string
  /** For kills and deaths: the weapon, as the kill feed names it, and whether it was a headshot. */
  weapon?: string
  headshot?: boolean
}

export type TimelineHighlight = { index: number; start: number; end: number; title: string }

export type TimelineData = {
  length: number
  rounds: TimelineRound[]
  markers: TimelineMarker[]
  highlights: TimelineHighlight[]
}

export type TimelineObjective = {
  time: number
  round: number
  objective: 'bomb-planted' | 'bomb-defused' | 'bomb-exploded'
}

/** Rounds shorter than this with no winner and no kills are warmup or restart stubs. */
const STUB_ROUND = 5

/** Seconds a decided round plays on when the demo does not show its restart: the game's usual delay. */
const RESTART_DELAY = 5
/** Longest wait for a restart kept in the round; a side switch or a pause can take longer. */
const MAX_RESTART_WAIT = 15
/** A round stops this long before the restart, so its last frame does not show the next one. */
const RESTART_MARGIN = 0.1

/**
 * When a round leaves the screen. The win message comes with the last kill,
 * but the game plays on for some seconds before it restarts.
 */
const restartTime = (rounds: HighlightInput['rounds'], index: number, length: number): number => {
  const round = rounds[index]
  const next = rounds[index + 1]
  // A round without a win message ended at the restart, or is still running.
  if (round.winner === null && (!next || next.startTime <= round.endTime)) return round.endTime
  const restart = next ? Math.min(next.startTime - RESTART_MARGIN, round.endTime + MAX_RESTART_WAIT) : round.endTime + RESTART_DELAY
  return Math.max(round.endTime, Math.min(restart, length))
}

/**
 * True for the round a match starts with at 0-0: the last one before the score
 * moves. The rounds before it were a warmup, or a game that was restarted.
 */
const opensMatch = (rounds: ReadonlyArray<{ played?: number }>, index: number): boolean =>
  rounds[index].played === 0 && rounds[index + 1]?.played !== 0

/** When the match on at a demo time started, so kills from a warmup or a restarted game are left out. */
export const matchStart = (input: HighlightInput, time: number): number => {
  const rounds = realRounds(input)
  let start = 0
  rounds.forEach((round, index) => {
    if (round.startTime <= time && opensMatch(rounds, index)) start = round.startTime
  })
  return start
}

/** Restarts and warmup leave short rounds with no winner and no kills; those are not rounds to players. */
const realRounds = (input: HighlightInput): HighlightInput['rounds'] => {
  const killRounds = new Set(input.kills.map((kill) => kill.round))
  return input.rounds.filter(
    (round) => round.winner !== null || killRounds.has(round.round) || round.endTime - round.startTime >= STUB_ROUND
  )
}

/**
 * Real rounds and their numbers as players count them. With a score in the
 * demo the number follows it, so it starts over when the score does.
 */
export const countRounds = (input: HighlightInput, length = Number.POSITIVE_INFINITY): TimelineRound[] => {
  const rounds = realRounds(input)
  let label = 0
  return rounds.map((round, index) => {
    label = round.played || opensMatch(rounds, index) ? (round.played ?? 0) + 1 : label + 1
    return {
      round: round.round,
      label,
      start: round.startTime,
      end: restartTime(input.rounds, input.rounds.indexOf(round), length),
      winner: round.winner
    }
  })
}

/**
 * Builds the match timeline: rounds coloured by winner, the followed player's
 * kills and deaths, bomb events, and the reel's clips.
 */
export const buildTimeline = (options: {
  input: HighlightInput
  objectives: TimelineObjective[]
  length: number
  player: string | null
  nameOf: (ref: string) => string
  highlights?: TimelineHighlight[]
  text?: ReelText
}): TimelineData => {
  const t = options.text ?? englishReelText
  const rounds = countRounds(options.input, options.length)
  const labels = new Map(rounds.map((round) => [round.round, round.label]))
  const prefix = (round: number) => (labels.has(round) ? t.roundPrefix(labels.get(round)!) : '')

  const markers: TimelineMarker[] = []
  for (const kill of options.input.kills) {
    if (!options.player) break
    const detail = t.weaponDetail(kill.weapon, kill.headshot)
    if (kill.killer === options.player && kill.victim !== options.player && !kill.teamKill) {
      markers.push({
        time: kill.time,
        kind: 'kill',
        text: `${prefix(kill.round)}${t.killed(options.nameOf(kill.victim), detail)}`,
        weapon: kill.weapon,
        headshot: kill.headshot
      })
    } else if (kill.victim === options.player) {
      const by = kill.killer && kill.killer !== options.player ? t.killedBy(options.nameOf(kill.killer), detail) : t.died
      markers.push({ time: kill.time, kind: 'death', text: `${prefix(kill.round)}${by}`, weapon: kill.weapon, headshot: kill.headshot })
    }
  }
  for (const objective of options.objectives) {
    markers.push({ time: objective.time, kind: objective.objective, text: `${prefix(objective.round)}${objective.objective === 'bomb-planted' ? t.bombPlanted : objective.objective === 'bomb-defused' ? t.bombDefused : t.bombExploded}` })
  }
  markers.sort((a, b) => a.time - b.time)

  return { length: options.length, rounds, markers, highlights: options.highlights ?? [] }
}
