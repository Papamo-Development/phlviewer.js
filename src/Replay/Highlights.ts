export type HighlightPlayer = {
  id: string
  name: string
  killCount: number
}

export type HighlightKill = {
  playerId: string
  killerIndex: number
  victimIndex: number
  time: number
  tick: number
  mapIndex: number
  round: number
  weapon: string
  headshot: boolean
}

export type HighlightRound = {
  mapIndex: number
  round: number
  startTime: number
  endTime: number
}

export type ReplayHighlights = {
  players: HighlightPlayer[]
  kills: HighlightKill[]
  rounds: HighlightRound[]
}

export type SlowMotionOptions = {
  enabled: boolean
  speed: number
  beforeSeconds: number
  afterSeconds: number
}

export type HighlightOptions = {
  preRollSeconds: number
  postRollSeconds: number
  fastForwardAfterSeconds: number
  fastForwardSpeed: number
  fadeJumpAfterSeconds: number
  fadeSeconds: number
  slowMotion: SlowMotionOptions
}

export type HighlightClip = {
  playerId: string
  entityIndex: number
  mapIndex: number
  round: number
  startTime: number
  endTime: number
  killTimes: number[]
}

export type HighlightGapAction =
  | { kind: 'complete' }
  | { kind: 'jump' }
  | { kind: 'play'; speed: number }

export const getHighlightPlayerId = (
  highlights: ReplayHighlights,
  entityIndex: number | null,
  replayPlayer: { userId?: unknown; name?: unknown; '*sid'?: unknown } | null | undefined,
  currentTime: number
) => {
  if (entityIndex === null) return null

  const steamId64 = steamId64ForPlayer(replayPlayer)
  if (steamId64) {
    const id = `steam:${steamId64}`
    if (highlights.players.some((player) => player.id === id)) return id
  }

  const userId = Number(replayPlayer?.userId)
  if (Number.isFinite(userId) && userId > 0) {
    const id = `user:${userId}`
    if (highlights.players.some((player) => player.id === id)) return id
  }

  const name = String(replayPlayer?.name ?? '').trim()
  const slotId = `slot:${entityIndex}:${name.toLowerCase()}`
  if (highlights.players.some((player) => player.id === slotId)) return slotId
  if (name) {
    const nameMatch = highlights.players.find(
      (player) => player.name.localeCompare(name, undefined, { sensitivity: 'base' }) === 0
    )
    if (nameMatch) return nameMatch.id
  }

  const indexedKill = [...highlights.kills]
    .reverse()
    .find((kill) => kill.killerIndex === entityIndex && kill.time <= currentTime)
    ?? highlights.kills.find((kill) => kill.killerIndex === entityIndex)
  return indexedKill?.playerId ?? null
}

const ROUND_RESULTS = new Set(['#CTs_Win', '#Terrorists_Win', '#Round_Draw'])

const readCString = (payload: Uint8Array, start: number) => {
  let value = ''
  for (let index = start; index < payload.length && payload[index] !== 0; index++) {
    value += String.fromCharCode(payload[index])
  }
  return value
}

const teamForModel = (model = '') => {
  if (/^(?:urban|gsg9|gign|sas|vip|spetsnaz)$/i.test(model)) return 'ct'
  if (/^(?:terror|leet|arctic|guerilla|militia)$/i.test(model)) return 'terrorist'
  return null
}

const STEAM_ID64_INDIVIDUAL_BASE = 76561197960265728n
const STEAM_ID64_INDIVIDUAL_MAX = STEAM_ID64_INDIVIDUAL_BASE + 0xffffffffn

const steamId64ForPlayer = (player: any) => {
  const value = String(player?.['*sid'] ?? '').trim()
  if (!/^\d+$/.test(value)) return null
  const id = BigInt(value)
  return id >= STEAM_ID64_INDIVIDUAL_BASE && id <= STEAM_ID64_INDIVIDUAL_MAX ? value : null
}

const playerId = (player: any, entityIndex: number) => {
  const steamId64 = steamId64ForPlayer(player)
  if (steamId64) return `steam:${steamId64}`
  const userId = Number(player?.userId)
  if (Number.isFinite(userId) && userId > 0) return `user:${userId}`
  return `slot:${entityIndex}:${String(player?.name ?? '').trim().toLowerCase()}`
}

export class HighlightAnalyzer {
  private kills: HighlightKill[] = []
  private playerKills = new Map<string, { name: string; count: number }>()
  private rounds: HighlightRound[] = [{ mapIndex: 0, round: 0, startTime: 0, endTime: Infinity }]
  private mapIndex = 0
  private round = 0
  private lastRoundTime: number | null = null
  private lastRoundStartTime = 0
  private pendingRound = false

  observe(frame: any, players: any[], mapIndex: number) {
    if (mapIndex !== this.mapIndex) {
      this.closeRound(frame.time)
      this.mapIndex = mapIndex
      this.round = 0
      this.lastRoundTime = null
      this.lastRoundStartTime = frame.time
      this.pendingRound = false
      this.rounds.push({ mapIndex, round: 0, startTime: frame.time, endTime: Infinity })
    }
    if (frame.type >= 2) return

    for (const message of frame.data) {
      const name = message.data?.name
      const payload = message.data?.payload as Uint8Array | undefined

      if (message.type >= 64 && name === 'RoundTime' && payload && payload.length >= 2) {
        const seconds = payload[0] | (payload[1] << 8)
        const repeatedRoundTimer = this.lastRoundTime === seconds && frame.time - this.lastRoundStartTime > 10
        if (
          this.pendingRound || repeatedRoundTimer ||
          (this.lastRoundTime !== null && seconds > this.lastRoundTime + 2)
        ) {
          this.startRound(frame.time)
        }
        this.lastRoundTime = seconds
        continue
      }

      if (message.type >= 64 && name === 'ResetHUD' && this.pendingRound) {
        this.startRound(frame.time)
        continue
      }

      if (message.type >= 64 && name === 'TextMsg' && payload) {
        const token = readCString(payload, 1)
        if (ROUND_RESULTS.has(token)) {
          this.closeRound(frame.time)
          this.pendingRound = true
        }
        continue
      }

      if (message.type < 64 || name !== 'DeathMsg' || !payload || payload.length < 4) continue
      if (this.pendingRound) this.startRound(frame.time)

      const killerIndex = payload[0]
      const victimIndex = payload[1]
      const killer = players[killerIndex]
      const victim = players[victimIndex]
      const killerName = String(killer?.name ?? '').trim()
      const victimName = String(victim?.name ?? '').trim()
      const weapon = readCString(payload, 3).toLowerCase()
      if (
        killerIndex <= 0 || victimIndex <= 0 || killerIndex === victimIndex ||
        !killerName || !victimName || weapon === 'teammate'
      ) continue
      const killerTeam = teamForModel(killer?.model)
      const victimTeam = teamForModel(victim?.model)
      if (killerTeam && victimTeam && killerTeam === victimTeam) continue

      const id = playerId(killer, killerIndex)
      this.kills.push({
        playerId: id,
        killerIndex,
        victimIndex,
        time: frame.time,
        tick: frame.tick,
        mapIndex,
        round: this.round,
        weapon,
        headshot: payload[2] !== 0
      })
      const existing = this.playerKills.get(id)
      this.playerKills.set(id, { name: killerName, count: (existing?.count ?? 0) + 1 })
    }
  }

  finish(length: number): ReplayHighlights {
    this.closeRound(length)
    return {
      players: Array.from(this.playerKills, ([id, player]) => ({
        id,
        name: player.name,
        killCount: player.count
      })).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id)),
      kills: this.kills.map((kill) => ({ ...kill })),
      rounds: this.rounds.map((round) => ({ ...round, endTime: Math.min(round.endTime, length) }))
    }
  }

  private closeRound(time: number) {
    const current = this.rounds[this.rounds.length - 1]
    if (current && current.endTime === Infinity) current.endTime = Math.max(current.startTime, time)
  }

  private startRound(time: number) {
    this.closeRound(time)
    this.round++
    this.pendingRound = false
    this.lastRoundStartTime = time
    this.rounds.push({ mapIndex: this.mapIndex, round: this.round, startTime: time, endTime: Infinity })
  }
}

export const buildHighlightClips = (
  analysis: ReplayHighlights,
  selectedPlayerId: string,
  options: HighlightOptions
): HighlightClip[] => {
  const rounds = new Map(analysis.rounds.map((round) => [`${round.mapIndex}:${round.round}`, round]))
  const mapEndTimes = new Map<number, number>()
  for (const round of analysis.rounds) {
    mapEndTimes.set(round.mapIndex, Math.max(mapEndTimes.get(round.mapIndex) ?? 0, round.endTime))
  }
  const kills = analysis.kills
    .filter((kill) => kill.playerId === selectedPlayerId)
    .sort((a, b) => a.time - b.time)
  const clips: HighlightClip[] = []

  for (const kill of kills) {
    const round = rounds.get(`${kill.mapIndex}:${kill.round}`)
    const startTime = Math.max(round?.startTime ?? 0, kill.time - options.preRollSeconds)
    const endTime = Math.min(mapEndTimes.get(kill.mapIndex) ?? Infinity, kill.time + options.postRollSeconds)
    const previous = clips[clips.length - 1]
    if (
      previous && previous.mapIndex === kill.mapIndex && previous.round === kill.round &&
      startTime <= previous.endTime
    ) {
      previous.endTime = Math.max(previous.endTime, endTime)
      previous.killTimes.push(kill.time)
      continue
    }
    clips.push({
      playerId: selectedPlayerId,
      entityIndex: kill.killerIndex,
      mapIndex: kill.mapIndex,
      round: kill.round,
      startTime,
      endTime,
      killTimes: [kill.time]
    })
  }
  return clips
}

export const getHighlightGapAction = (
  clip: HighlightClip,
  next: HighlightClip | undefined,
  options: HighlightOptions
): HighlightGapAction => {
  if (!next) return { kind: 'complete' }
  const gap = Math.max(0, next.startTime - clip.endTime)
  if (
    next.mapIndex !== clip.mapIndex || next.round !== clip.round ||
    gap > options.fadeJumpAfterSeconds
  ) return { kind: 'jump' }
  return {
    kind: 'play',
    speed: gap > options.fastForwardAfterSeconds ? options.fastForwardSpeed : 1
  }
}

export const getHighlightSpeed = (time: number, clip: HighlightClip, options: HighlightOptions) => {
  const slow = options.slowMotion
  if (slow.enabled && clip.killTimes.some((killTime) =>
    time >= killTime - slow.beforeSeconds && time <= killTime + slow.afterSeconds
  )) return slow.speed
  return 1
}
