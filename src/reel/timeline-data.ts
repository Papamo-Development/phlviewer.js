import type { HighlightInput, HighlightTeam } from './highlight-picker.ts'
import { englishReelText, type ReelText } from './text.ts'

export type TimelineRound = {
  /** The parser's round number. */
  round: number
  /** Round number as players count it: warmup and restart stubs left out. */
  label: number
  start: number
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

/**
 * Real rounds and their numbers as players count them. Restarts and warmup
 * leave short rounds with no winner; those get no number.
 */
export const countRounds = (input: HighlightInput): TimelineRound[] => {
  const killRounds = new Set(input.kills.map((kill) => kill.round))
  let label = 0
  return input.rounds
    .filter(
      (round) => round.winner !== null || killRounds.has(round.round) || round.endTime - round.startTime >= STUB_ROUND
    )
    .map((round) => ({
      round: round.round,
      label: ++label,
      start: round.startTime,
      end: round.endTime,
      winner: round.winner
    }))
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
  const rounds = countRounds(options.input)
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
