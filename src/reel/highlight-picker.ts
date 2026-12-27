/**
 * Picks the best plays of a match from its demo events.
 *
 * A candidate is a run of kills by one player inside one round. Each candidate
 * is scored, trimmed to a clip window, and the best non-overlapping clips are
 * returned in match order. The weights are a first guess meant to be tuned
 * against real matches; keep them here so tests pin their effect.
 */

export type HighlightTeam = 'ct' | 'terrorist'

export type HighlightKill = {
  time: number
  round: number
  killer: string | null
  victim: string
  killerTeam: HighlightTeam | null
  victimTeam: HighlightTeam | null
  weapon: string
  headshot: boolean
  teamKill: boolean
  suicide: boolean
  world: boolean
}

export type HighlightRound = {
  round: number
  startTime: number
  endTime: number
  winner: HighlightTeam | null
  /** Players on each side when the round started. */
  sizes: Record<HighlightTeam, number>
  /** Rounds both teams had won when this one started; missing when the demo has no score. */
  played?: number
}

export type HighlightInput = {
  kills: HighlightKill[]
  rounds: HighlightRound[]
}

export type HighlightTag = 'ace' | '4k' | '3k' | '2k' | 'clutch' | 'knife' | 'headshots' | 'opening'

export type HighlightClip = {
  player: string
  round: number
  startTime: number
  endTime: number
  killTimes: number[]
  score: number
  tags: HighlightTag[]
  /** Enemies alive when a won clutch started; 0 when it was not a clutch. */
  clutchAgainst: number
}

export const HIGHLIGHT_WEIGHTS = {
  kill: 100,
  headshot: 20,
  knife: 200,
  opening: 30,
  roundWinning: 50,
  quickFollowUp: 40,
  clutchPerEnemy: 150,
  multiKill: { 3: 150, 4: 300, 5: 600 } as Record<number, number>
}

/** Seconds shown before the first and after the last kill of a clip. */
export const CLIP_LEAD_IN = 4
export const CLIP_LEAD_OUT = 2
/** Longest stretch between the first and last kill kept in one clip. */
export const MAX_KILL_SPAN = 14
/** Kills closer than this earn the quick follow-up bonus. */
const QUICK_FOLLOW_UP_SECONDS = 3

const isKnife = (weapon: string): boolean => weapon === 'knife'

const countedKills = (kills: HighlightKill[]): HighlightKill[] =>
  kills.filter((kill) => kill.killer && !kill.teamKill && !kill.suicide && !kill.world)

const otherTeam = (team: HighlightTeam): HighlightTeam => (team === 'ct' ? 'terrorist' : 'ct')

/** Players of `team` still alive just before `time` in the round. */
const aliveBefore = (
  roundKills: HighlightKill[],
  round: HighlightRound,
  team: HighlightTeam,
  time: number
): number =>
  round.sizes[team] -
  roundKills.filter((kill) => kill.time < time && kill.victimTeam === team).length

const scoreRun = (
  run: HighlightKill[],
  roundKills: HighlightKill[],
  round: HighlightRound | undefined
): Pick<HighlightClip, 'score' | 'tags' | 'clutchAgainst'> => {
  const w = HIGHLIGHT_WEIGHTS
  const tags: HighlightTag[] = []
  let score = run.length * w.kill

  const headshots = run.filter((kill) => kill.headshot).length
  score += headshots * w.headshot
  if (run.length >= 2 && headshots === run.length) tags.push('headshots')

  const knives = run.filter((kill) => isKnife(kill.weapon)).length
  score += knives * w.knife
  if (knives) tags.push('knife')

  const multi = Math.min(run.length, 5)
  score += w.multiKill[multi] ?? 0
  if (multi >= 2) tags.unshift(multi === 5 ? 'ace' : (`${multi}k` as HighlightTag))

  for (let index = 1; index < run.length; index++) {
    if (run[index].time - run[index - 1].time <= QUICK_FOLLOW_UP_SECONDS) score += w.quickFollowUp
  }

  const enemyKills = countedKills(roundKills)
  if (enemyKills[0] === run[0]) {
    score += w.opening
    tags.push('opening')
  }

  let clutchAgainst = 0
  const team = run[0].killerTeam
  if (round && team && round.winner === team) {
    if (enemyKills[enemyKills.length - 1] === run[run.length - 1]) score += w.roundWinning
    const teammatesAlive = aliveBefore(roundKills, round, team, run[0].time)
    const enemiesAlive = aliveBefore(roundKills, round, otherTeam(team), run[0].time)
    if (teammatesAlive === 1 && enemiesAlive >= 2 && run.length >= 2) {
      clutchAgainst = enemiesAlive
      score += enemiesAlive * w.clutchPerEnemy
      tags.unshift('clutch')
    }
  }

  return { score, tags, clutchAgainst }
}

/** Every player's best kill run of each round, as a scored clip. */
export const findHighlightCandidates = (input: HighlightInput): HighlightClip[] => {
  const rounds = new Map(input.rounds.map((round) => [round.round, round]))
  const killsByRound = new Map<number, HighlightKill[]>()
  for (const kill of [...input.kills].sort((a, b) => a.time - b.time)) {
    const list = killsByRound.get(kill.round) ?? []
    list.push(kill)
    killsByRound.set(kill.round, list)
  }

  const candidates: HighlightClip[] = []
  for (const [roundNumber, roundKills] of killsByRound) {
    const round = rounds.get(roundNumber)
    const byPlayer = new Map<string, HighlightKill[]>()
    for (const kill of countedKills(roundKills)) {
      const list = byPlayer.get(kill.killer as string) ?? []
      list.push(kill)
      byPlayer.set(kill.killer as string, list)
    }

    for (const [player, kills] of byPlayer) {
      let best: HighlightClip | null = null
      // At most five kills per player and round, so every contiguous run is cheap to try.
      for (let first = 0; first < kills.length; first++) {
        for (let last = first; last < kills.length; last++) {
          if (kills[last].time - kills[first].time > MAX_KILL_SPAN) break
          const run = kills.slice(first, last + 1)
          const scored = scoreRun(run, roundKills, round)
          if (best && scored.score <= best.score) continue
          const startTime = Math.max(round?.startTime ?? 0, run[0].time - CLIP_LEAD_IN)
          const endTime = run[run.length - 1].time + CLIP_LEAD_OUT
          best = {
            player,
            round: roundNumber,
            startTime,
            endTime,
            killTimes: run.map((kill) => kill.time),
            ...scored
          }
        }
      }
      if (best) candidates.push(best)
    }
  }
  return candidates
}

const overlaps = (a: HighlightClip, b: HighlightClip): boolean =>
  a.startTime < b.endTime && b.startTime < a.endTime

/** The player whose candidates add up to the highest score. */
export const pickMatchMvp = (candidates: HighlightClip[]): string | null => {
  const totals = new Map<string, number>()
  for (const clip of candidates) totals.set(clip.player, (totals.get(clip.player) ?? 0) + clip.score)
  let mvp: string | null = null
  for (const [player, total] of totals) {
    if (mvp === null || total > (totals.get(mvp) ?? 0)) mvp = player
  }
  return mvp
}

/** Up to `limit` of a player's best clips that do not overlap, in match order. */
export const pickPlayerHighlights = (
  candidates: HighlightClip[],
  player: string,
  limit = 3
): HighlightClip[] => {
  const chosen: HighlightClip[] = []
  const ranked = candidates
    .filter((clip) => clip.player === player)
    .sort((a, b) => b.score - a.score || a.startTime - b.startTime)
  for (const clip of ranked) {
    if (chosen.length >= limit) break
    if (!chosen.some((other) => overlaps(other, clip))) chosen.push(clip)
  }
  return chosen.sort((a, b) => a.startTime - b.startTime)
}
