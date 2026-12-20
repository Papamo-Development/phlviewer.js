import type { ExtractedMatchEvents, KillEvent, MatchTeam } from './MatchEvents'

export type DemoMomentType = 'quick-multikill' | 'round-multikill' | 'clutch' | 'knife-kill' | 'single-kill'

export type DemoMoment = {
  id: string
  type: DemoMomentType
  playerId: string
  player: string
  title: string
  detail: string
  time: number
  seekTime: number
  endTime: number
  eventTimes: number[]
  entityIndex: number
  establishEntityIndex: number | null
  mapIndex: number
  round: number
}

type Team = Exclude<MatchTeam, null>

type Participant = {
  ref: string
  name: string
  slot: number
  team: Team
}

type ClutchCandidate = Participant & {
  opponents: number
  time: number
  seekTime: number
  eventTimes: number[]
  establishEntityIndex: number | null
  mapIndex: number
  round: number
}

const QUICK_MULTIKILL_SECONDS = 5

const isCleanKill = (event: KillEvent) => (
  event.killer !== null && !event.teamKill && !event.suicide && !event.world
)

const playerRoundKey = (mapIndex: number, round: number, player: string | null) => (
  `${mapIndex}:${round}:${player}`
)
const groupKey = (event: KillEvent) => playerRoundKey(event.mapIndex, event.round, event.killer)
const roundKey = (mapIndex: number, round: number) => `${mapIndex}:${round}`

const pluralizeKills = (count: number) => `${count} ${count === 1 ? 'kill' : 'kills'}`

const singleKillScore = (kill: KillEvent) => {
  const weaponScore: Record<string, number> = {
    scout: 60,
    deagle: 50,
    awp: 40,
    grenade: 35,
    usp: 25,
    glock18: 25
  }
  return (kill.headshot ? 100 : 0) + (weaponScore[kill.weapon] ?? 0)
}

const momentId = (
  type: DemoMomentType,
  mapIndex: number,
  round: number,
  player: string,
  time: number
) => `${type}:${mapIndex}:${round}:${player}:${time}`

const addKillMoment = (
  moments: DemoMoment[],
  type: DemoMomentType,
  kill: KillEvent,
  roundStart: number,
  endTime: number,
  eventTimes: number[],
  establishEntityIndex: number | null,
  title: string,
  detail: string
) => {
  if (!kill.killer) return
  moments.push({
    id: momentId(type, kill.mapIndex, kill.round, kill.killer, kill.time),
    type,
    playerId: kill.killer,
    player: kill.killerName,
    title,
    detail,
    time: kill.time,
    seekTime: Math.max(roundStart, kill.time - 5),
    endTime,
    eventTimes: [...eventTimes],
    entityIndex: kill.killerSlot,
    establishEntityIndex,
    mapIndex: kill.mapIndex,
    round: kill.round
  })
}

export const buildDemoMoments = (analysis: ExtractedMatchEvents): DemoMoment[] => {
  const moments: DemoMoment[] = []
  const roundStarts = new Map<string, number>()
  const killsByPlayerRound = new Map<string, KillEvent[]>()
  const killsByPlayer = new Map<string, KillEvent[]>()

  for (const event of analysis.events) {
    if (event.type === 'round-start') {
      roundStarts.set(roundKey(event.mapIndex, event.round), event.time)
    } else if (event.type === 'kill' && isCleanKill(event)) {
      const kills = killsByPlayerRound.get(groupKey(event)) ?? []
      kills.push(event)
      killsByPlayerRound.set(groupKey(event), kills)
      const playerKills = killsByPlayer.get(event.killer!) ?? []
      playerKills.push(event)
      killsByPlayer.set(event.killer!, playerKills)

      if (event.weapon === 'knife') {
        const start = roundStarts.get(roundKey(event.mapIndex, event.round)) ?? 0
        addKillMoment(
          moments,
          'knife-kill',
          event,
          start,
          event.time + 3,
          [event.time],
          event.victimSlot,
          `${event.killerName} got a knife kill`,
          `Knife kill on ${event.victimName}`
        )
      }
    }
  }

  for (const kills of killsByPlayerRound.values()) {
    kills.sort((a, b) => a.time - b.time)
    const first = kills[0]
    const start = roundStarts.get(roundKey(first.mapIndex, first.round)) ?? 0

    if (kills.length >= 3) {
      addKillMoment(
        moments,
        'round-multikill',
        first,
        start,
        kills[kills.length - 1].time + 3,
        kills.map((kill) => kill.time),
        first.victimSlot,
        `${first.killerName} had a ${kills.length}K round`,
        `${pluralizeKills(kills.length)} in round ${first.round}`
      )
    }

    let sequence: KillEvent[] = []
    const flushSequence = () => {
      if (sequence.length < 2) {
        sequence = []
        return
      }
      const sequenceFirst = sequence[0]
      const duration = sequence[sequence.length - 1].time - sequenceFirst.time
      addKillMoment(
        moments,
        'quick-multikill',
        sequenceFirst,
        start,
        sequence[sequence.length - 1].time + 3,
        sequence.map((kill) => kill.time),
        null,
        `${sequenceFirst.killerName} got a quick ${sequence.length}K`,
        `${pluralizeKills(sequence.length)} in ${duration.toFixed(1)}s`
      )
      sequence = []
    }

    for (const kill of kills) {
      const previous = sequence[sequence.length - 1]
      if (previous && kill.time - previous.time > QUICK_MULTIKILL_SECONDS) flushSequence()
      sequence.push(kill)
    }
    flushSequence()
  }

  const roster = new Map<number, Participant>()
  let alive = new Map<string, Participant>()
  let candidates = new Map<Team, ClutchCandidate>()
  let currentRound: { mapIndex: number; round: number; startTime: number } | null = null

  const findCandidate = (team: Team, time: number) => {
    if (!currentRound || candidates.has(team)) return
    const teammates = [...alive.values()].filter((player) => player.team === team)
    const opponents = [...alive.values()].filter((player) => player.team !== team)
    if (teammates.length !== 1 || opponents.length < 2) return
    const participant = teammates[0]
    const initialSeekTime = Math.max(currentRound.startTime, time - 5)
    const priorKills = (killsByPlayerRound.get(
      playerRoundKey(currentRound.mapIndex, currentRound.round, participant.ref)
    ) ?? []).filter((kill) => kill.time >= initialSeekTime && kill.time <= time)
    const actionTimes = priorKills.map((kill) => kill.time)
    const seekTime = actionTimes.length > 0
      ? Math.max(currentRound.startTime, actionTimes[0] - 5)
      : initialSeekTime
    candidates.set(team, {
      ...participant,
      opponents: opponents.length,
      time,
      seekTime,
      eventTimes: [...new Set([...actionTimes, time])],
      establishEntityIndex: opponents[0]?.slot ?? null,
      mapIndex: currentRound.mapIndex,
      round: currentRound.round
    })
  }

  for (const event of analysis.events) {
    if (event.type === 'map-start') {
      roster.clear()
      alive.clear()
      candidates.clear()
      currentRound = null
      continue
    }

    if (event.type === 'player-update') {
      const previous = roster.get(event.slot)
      const wasAlive = previous ? alive.has(previous.ref) : true
      if (previous && currentRound) alive.delete(previous.ref)
      if (event.team) {
        const participant = {
          ref: event.player,
          name: event.name,
          slot: event.slot,
          team: event.team
        }
        roster.set(event.slot, participant)
        if (currentRound && wasAlive) alive.set(participant.ref, participant)
      } else {
        roster.delete(event.slot)
      }
      if (currentRound) {
        findCandidate('ct', event.time)
        findCandidate('terrorist', event.time)
      }
      continue
    }

    if (event.type === 'round-start') {
      currentRound = { mapIndex: event.mapIndex, round: event.round, startTime: event.time }
      alive = new Map([...roster.values()].map((player) => [player.ref, player]))
      candidates = new Map()
      findCandidate('ct', event.time)
      findCandidate('terrorist', event.time)
      continue
    }

    if (event.type === 'kill' && currentRound) {
      alive.delete(event.victim)
      findCandidate('ct', event.time)
      findCandidate('terrorist', event.time)
      for (const candidate of candidates.values()) {
        if (
          event.time !== candidate.time &&
          (event.killer === candidate.ref || event.victim === candidate.ref)
        ) candidate.eventTimes.push(event.time)
      }
      continue
    }

    if (event.type === 'round-end' && currentRound) {
      const winner = event.winner
      const candidate = winner ? candidates.get(winner) : undefined
      if (candidate && alive.has(candidate.ref)) {
        moments.push({
          id: momentId('clutch', candidate.mapIndex, candidate.round, candidate.ref, candidate.time),
          type: 'clutch',
          playerId: candidate.ref,
          player: candidate.name,
          title: `${candidate.name} won a 1v${candidate.opponents} clutch`,
          detail: `Clutch in round ${candidate.round}`,
          time: candidate.time,
          seekTime: candidate.seekTime,
          endTime: event.time,
          eventTimes: [...candidate.eventTimes, event.time],
          entityIndex: candidate.slot,
          establishEntityIndex: candidate.establishEntityIndex,
          mapIndex: candidate.mapIndex,
          round: candidate.round
        })
      }
      currentRound = null
      alive.clear()
      candidates.clear()
    }
  }

  const playersWithMoments = new Set(moments.map((moment) => moment.playerId))
  for (const [playerId, kills] of killsByPlayer) {
    if (playersWithMoments.has(playerId)) continue
    const best = [...kills].sort((first, second) => (
      singleKillScore(second) - singleKillScore(first) || first.time - second.time
    ))[0]
    const start = roundStarts.get(roundKey(best.mapIndex, best.round)) ?? 0
    const weapon = best.weapon === 'glock18' ? 'Glock' : best.weapon.toLocaleUpperCase()
    addKillMoment(
      moments,
      'single-kill',
      best,
      start,
      best.time + 2,
      [best.time],
      null,
      best.headshot
        ? `${best.killerName} hit a ${weapon} headshot`
        : `${best.killerName} got a ${weapon} pick`,
      `${best.headshot ? 'Headshot' : 'Kill'} on ${best.victimName} in round ${best.round}`
    )
  }

  return moments.sort((a, b) => a.time - b.time || a.type.localeCompare(b.type))
}
