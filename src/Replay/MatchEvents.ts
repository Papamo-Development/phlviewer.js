export type MatchTeam = 'ct' | 'terrorist' | null

export type MatchPlayer = {
  ref: string
  steamId64: string | null
  userIds: number[]
  slots: number[]
  names: string[]
  models: string[]
  teams: Exclude<MatchTeam, null>[]
}

type MatchEventBase = {
  time: number
  tick: number
  mapIndex: number
}

export type MapStartEvent = MatchEventBase & {
  type: 'map-start'
  mapName: string
}

export type PlayerUpdateEvent = MatchEventBase & {
  type: 'player-update'
  player: string
  slot: number
  steamId64: string | null
  userId: number | null
  name: string
  model: string
  team: MatchTeam
}

export type RoundStartEvent = MatchEventBase & {
  type: 'round-start'
  round: number
}

export type RoundEndEvent = MatchEventBase & {
  type: 'round-end'
  round: number
  winner: MatchTeam
  reason: string
}

export type ObjectiveEvent = MatchEventBase & {
  type: 'objective'
  round: number
  objective: 'bomb-planted' | 'bomb-defused' | 'bomb-exploded'
}

export type KillEvent = MatchEventBase & {
  type: 'kill'
  round: number
  killer: string | null
  victim: string
  killerSlot: number
  victimSlot: number
  killerName: string
  victimName: string
  killerTeam: MatchTeam
  victimTeam: MatchTeam
  weapon: string
  headshot: boolean
  teamKill: boolean
  suicide: boolean
  world: boolean
}

export type MatchEvent =
  | MapStartEvent
  | PlayerUpdateEvent
  | RoundStartEvent
  | RoundEndEvent
  | ObjectiveEvent
  | KillEvent

/**
 * The game server's clock (`svc_time`, the AMX Mod X `get_gametime()`) at a
 * demo time. Data the server logs by game time lines up with the demo through it.
 */
export type ServerClockSample = { mapIndex: number; demoTime: number; serverTime: number }

export type ExtractedMatchEvents = {
  players: MatchPlayer[]
  events: MatchEvent[]
  warnings: string[]
  /** About one sample a second, plus one at every jump of the server clock. */
  clock?: ServerClockSample[]
}

const SVC_TIME = 7

const ROUND_RESULTS: Record<string, { winner: MatchTeam; reason: string }> = {
  '#CTs_Win': { winner: 'ct', reason: 'cts-win' },
  '#Terrorists_Win': { winner: 'terrorist', reason: 'terrorists-win' },
  '#Round_Draw': { winner: null, reason: 'draw' }
}

// The CS game DLL ends objective rounds with only these messages; no
// #CTs_Win or #Terrorists_Win follows them (checked on a 2026 socal de_lite
// HLTV demo, where every bomb explosion ended its round this way).
const OBJECTIVE_ROUND_RESULTS: Record<string, { winner: MatchTeam; reason: string }> = {
  '#Target_Bombed': { winner: 'terrorist', reason: 'bomb-exploded' },
  '#Bomb_Defused': { winner: 'ct', reason: 'bomb-defused' },
  '#Target_Saved': { winner: 'ct', reason: 'target-saved' },
  '#All_Hostages_Rescued': { winner: 'ct', reason: 'hostages-rescued' },
  '#Hostages_Not_Rescued': { winner: 'terrorist', reason: 'hostages-not-rescued' },
  '#VIP_Escaped': { winner: 'ct', reason: 'vip-escaped' },
  '#VIP_Assassinated': { winner: 'terrorist', reason: 'vip-assassinated' },
  '#VIP_Not_Escaped': { winner: 'terrorist', reason: 'vip-not-escaped' },
  '#Terrorists_Escaped': { winner: 'terrorist', reason: 'terrorists-escaped' },
  '#CTs_PreventEscape': { winner: 'ct', reason: 'escape-prevented' },
  '#Escaping_Terrorists_Neutralized': { winner: 'ct', reason: 'escapees-neutralized' },
  '#Terrorists_Not_Escaped': { winner: 'ct', reason: 'terrorists-not-escaped' }
}

/** Longest freeze time treated as part of the round that follows it. */
const MAX_FREEZE_TIME = 30

const OBJECTIVES: Record<string, ObjectiveEvent['objective']> = {
  '#Bomb_Planted': 'bomb-planted',
  '#Bomb_Defused': 'bomb-defused',
  '#Target_Bombed': 'bomb-exploded'
}

const readCString = (payload: Uint8Array, start: number) => {
  let value = ''
  for (let index = start; index < payload.length && payload[index] !== 0; index++) {
    value += String.fromCharCode(payload[index])
  }
  return value
}

const teamForModel = (model = ''): MatchTeam => {
  if (/^(?:urban|gsg9|gign|sas|vip|spetsnaz)$/i.test(model)) return 'ct'
  if (/^(?:terror|leet|arctic|guerilla|militia)$/i.test(model)) return 'terrorist'
  return null
}

const positiveInteger = (value: unknown) => {
  const number = Number(value)
  return Number.isInteger(number) && number > 0 ? number : null
}

const STEAM_ID64_INDIVIDUAL_BASE = 76561197960265728n
const STEAM_ID64_INDIVIDUAL_MAX = STEAM_ID64_INDIVIDUAL_BASE + 0xffffffffn

const steamId64ForPlayer = (player: any) => {
  const value = String(player?.['*sid'] ?? '').trim()
  if (!/^\d+$/.test(value)) return null
  const id = BigInt(value)
  return id >= STEAM_ID64_INDIVIDUAL_BASE && id <= STEAM_ID64_INDIVIDUAL_MAX ? value : null
}

const addUnique = <T>(values: T[], value: T) => {
  if (value !== '' && !values.includes(value)) values.push(value)
}

export class MatchEventExtractor {
  private events: MatchEvent[] = []
  private players = new Map<string, MatchPlayer>()
  private slots = new Map<number, { ref: string; signature: string }>()
  private fallbackPlayer = 0
  /** A reconnect's new reference, mapped to the player it continues. */
  private returned = new Map<string, string>()
  private mapIndex = -1
  private round = 0
  private roundStarted = false
  private pendingRound = false
  private lastRoundTime: number | null = null
  private lastRoundStartTime = 0
  private deathMessageCount = 0
  private roundStartDeaths = 0
  private clock: ServerClockSample[] = []
  private previousClock: ServerClockSample | null = null

  observe(frame: any, replayPlayers: any[], mapIndex: number, mapName: string) {
    if (mapIndex !== this.mapIndex) this.startMap(frame, mapIndex, mapName)
    this.synchronizePlayers(frame, replayPlayers)
    if (frame.type >= 2) return

    for (const message of frame.data) {
      if (message.type === SVC_TIME && typeof message.data?.time === 'number') {
        this.noteClock(frame.time, message.data.time)
        continue
      }
      if (message.type < 64) continue
      const name = message.data?.name
      const payload = message.data?.payload as Uint8Array | undefined

      if (name === 'RoundTime' && payload && payload.length >= 2) {
        const seconds = payload[0] | (payload[1] << 8)
        const repeatedRoundTimer = this.lastRoundTime === seconds && frame.time - this.lastRoundStartTime > 10
        // When freeze time ends the timer jumps up to the full round time.
        // That continues the round that started at freeze time.
        const freezeTimeEnded =
          this.roundStarted && !this.pendingRound &&
          this.lastRoundTime !== null && seconds > this.lastRoundTime + 2 &&
          frame.time - this.lastRoundStartTime <= MAX_FREEZE_TIME &&
          this.deathMessageCount === this.roundStartDeaths
        if (freezeTimeEnded) {
          this.lastRoundTime = seconds
          continue
        }
        if (
          !this.roundStarted || this.pendingRound || repeatedRoundTimer ||
          (this.lastRoundTime !== null && seconds > this.lastRoundTime + 2)
        ) this.startRound(frame)
        this.lastRoundTime = seconds
        continue
      }

      if (name === 'ResetHUD' && this.pendingRound) {
        this.startRound(frame)
        continue
      }

      if (name === 'TextMsg' && payload) {
        const token = readCString(payload, 1)
        const result = ROUND_RESULTS[token] ?? OBJECTIVE_ROUND_RESULTS[token]
        // A round ends once; a later win message for it adds nothing.
        if (result && !this.pendingRound) {
          this.ensureRound(frame)
          this.events.push({
            type: 'round-end',
            time: frame.time,
            tick: frame.tick,
            mapIndex: this.mapIndex,
            round: this.round,
            ...result
          })
          this.pendingRound = true
        }
        const objective = OBJECTIVES[token]
        if (objective) {
          // Bomb explosions and defuses also end the round above; they stay in it.
          if (!this.roundStarted) this.startRound(frame)
          this.events.push({
            type: 'objective',
            time: frame.time,
            tick: frame.tick,
            mapIndex: this.mapIndex,
            round: this.round,
            objective
          })
        }
        continue
      }

      if (name !== 'DeathMsg' || !payload || payload.length < 4) continue
      this.observeDeath(frame, replayPlayers, payload)
    }
  }

  finish(): ExtractedMatchEvents {
    const warnings = []
    if (this.deathMessageCount === 0) warnings.push('No player death messages were found in the demo.')
    return {
      players: Array.from(this.players.values(), (player) => ({
        ...player,
        userIds: [...player.userIds],
        slots: [...player.slots],
        names: [...player.names],
        models: [...player.models],
        teams: [...player.teams]
      })).sort((a, b) => a.ref.localeCompare(b.ref)),
      events: this.events.map((event) => ({ ...event })),
      warnings,
      clock: this.clock.map((sample) => ({ ...sample }))
    }
  }

  private noteClock(demoTime: number, serverTime: number) {
    const last = this.clock[this.clock.length - 1]
    const expected = last ? last.serverTime + (demoTime - last.demoTime) : serverTime
    // A pause or map change moves the server clock apart from the demo's: keep
    // a sample on both sides of the jump, and about one a second otherwise.
    const jumped = Math.abs(serverTime - expected) > 0.25 || last?.mapIndex !== this.mapIndex
    if (!last || jumped || demoTime - last.demoTime >= 1) {
      if (jumped && last && this.previousClock && this.previousClock.demoTime > last.demoTime)
        this.clock.push(this.previousClock)
      this.clock.push({ mapIndex: this.mapIndex, demoTime, serverTime })
    }
    this.previousClock = { mapIndex: this.mapIndex, demoTime, serverTime }
  }

  private startMap(frame: any, mapIndex: number, mapName: string) {
    this.slots.clear()
    this.mapIndex = mapIndex
    this.round = 0
    this.roundStarted = false
    this.pendingRound = false
    this.lastRoundTime = null
    this.lastRoundStartTime = frame.time
    this.events.push({
      type: 'map-start',
      time: frame.time,
      tick: frame.tick,
      mapIndex,
      mapName
    })
  }

  private startRound(frame: any) {
    this.round++
    this.roundStarted = true
    this.pendingRound = false
    this.lastRoundStartTime = frame.time
    this.roundStartDeaths = this.deathMessageCount
    this.events.push({
      type: 'round-start',
      time: frame.time,
      tick: frame.tick,
      mapIndex: this.mapIndex,
      round: this.round
    })
  }

  private ensureRound(frame: any) {
    if (!this.roundStarted || this.pendingRound) this.startRound(frame)
  }

  private synchronizePlayers(frame: any, replayPlayers: any[]) {
    replayPlayers.forEach((player, slot) => {
      if (!player || slot <= 0) return
      if (String(player['*hltv'] ?? '') === '1') return
      const userId = positiveInteger(player.userId)
      const steamId64 = steamId64ForPlayer(player)
      const name = String(player.name ?? '').trim()
      const model = String(player.model ?? '').trim().toLowerCase()
      if (!name && userId === null) return

      const previous = this.slots.get(slot)
      let ref = previous?.ref
      const persistentRef = steamId64 === null ? null : `steam:${steamId64}`
      if (!ref || persistentRef !== null || (userId !== null && ref !== `demo-user:${userId}`)) {
        ref = persistentRef ?? (userId === null ? `anonymous:${++this.fallbackPlayer}` : `demo-user:${userId}`)
      }
      if (persistentRef === null) ref = this.returningPlayer(ref, slot, name, replayPlayers)
      const team = teamForModel(model)
      const signature = `${ref}\u0000${userId ?? ''}\u0000${name}\u0000${model}\u0000${team ?? ''}`
      if (previous?.signature === signature) return

      this.slots.set(slot, { ref, signature })
      let matchPlayer = this.players.get(ref)
      if (!matchPlayer) {
        matchPlayer = { ref, steamId64, userIds: [], slots: [], names: [], models: [], teams: [] }
        this.players.set(ref, matchPlayer)
      }
      if (userId !== null) addUnique(matchPlayer.userIds, userId)
      addUnique(matchPlayer.slots, slot)
      addUnique(matchPlayer.names, name)
      addUnique(matchPlayer.models, model)
      if (team) addUnique(matchPlayer.teams, team)

      this.events.push({
        type: 'player-update',
        time: frame.time,
        tick: frame.tick,
        mapIndex: this.mapIndex,
        player: ref,
        slot,
        steamId64,
        userId,
        name,
        model,
        team
      })
    })
  }

  /**
   * A player without a Steam identity (CS 1.3, bots) gets a new user id each
   * time they connect, so someone who reconnects would count as a new player.
   * A new reference whose name belongs to a player who holds no slot any more
   * is that player coming back. Two people playing at once under one name stay
   * apart, because the first still holds a slot.
   */
  private returningPlayer(ref: string, slot: number, name: string, replayPlayers: any[]): string {
    const known = this.returned.get(ref)
    if (known) return known
    if (!name || this.players.has(ref)) return ref
    const held = new Set<string>()
    // A slot is kept in `slots` after its player leaves; only one the demo
    // still lists a player in counts as held.
    this.slots.forEach((entry, index) => {
      const occupant = replayPlayers[index]
      if (index !== slot && occupant && String(occupant.name ?? '').trim()) held.add(entry.ref)
    })
    for (const player of this.players.values()) {
      if (player.steamId64 !== null || held.has(player.ref)) continue
      if (player.names[player.names.length - 1] !== name) continue
      this.returned.set(ref, player.ref)
      return player.ref
    }
    return ref
  }

  private observeDeath(frame: any, replayPlayers: any[], payload: Uint8Array) {
    const killerSlot = payload[0]
    const victimSlot = payload[1]
    const victim = replayPlayers[victimSlot]
    if (victimSlot <= 0 || !victim) return

    this.deathMessageCount++
    // Kills after the round-end message (exit frags) still belong to the
    // round that just ended; only the next round timer starts a new one.
    if (!this.roundStarted) this.startRound(frame)
    const killer = killerSlot > 0 ? replayPlayers[killerSlot] : undefined
    const killerRef = killer ? this.slots.get(killerSlot)?.ref ?? null : null
    const victimRef = this.slots.get(victimSlot)?.ref
    if (!victimRef) return

    const killerTeam = teamForModel(killer?.model)
    const victimTeam = teamForModel(victim.model)
    const weapon = readCString(payload, 3).toLowerCase()
    const suicide = killerSlot === victimSlot
    const world = killerSlot === 0 || !killer
    this.events.push({
      type: 'kill',
      time: frame.time,
      tick: frame.tick,
      mapIndex: this.mapIndex,
      round: this.round,
      killer: killerRef,
      victim: victimRef,
      killerSlot,
      victimSlot,
      killerName: String(killer?.name ?? '').trim(),
      victimName: String(victim.name ?? '').trim(),
      killerTeam,
      victimTeam,
      weapon,
      headshot: payload[2] !== 0,
      teamKill: weapon === 'teammate' || (!suicide && killerTeam !== null && killerTeam === victimTeam),
      suicide,
      world
    })
  }
}
