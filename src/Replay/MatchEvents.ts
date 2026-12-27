export type MatchTeam = 'ct' | 'terrorist' | null

export type MatchPlayer = {
  ref: string
  steamId64: string | null
  userIds: number[]
  slots: number[]
  names: string[]
  models: string[]
  teams: Exclude<MatchTeam, null>[]
  /** Other references that turned out to be this player, such as a stand-in bot's. */
  aliases?: string[]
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

/** The score from a demo time on, as the server sent it; recorded when it changes. */
export type ScoreSample = { mapIndex: number; time: number; ct: number; terrorist: number }

export type ExtractedMatchEvents = {
  players: MatchPlayer[]
  events: MatchEvent[]
  warnings: string[]
  /** About one sample a second, plus one at every jump of the server clock. */
  clock?: ServerClockSample[]
  scores?: ScoreSample[]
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

const TEAM_NAMES: Record<string, MatchTeam> = { CT: 'ct', TERRORIST: 'terrorist' }

/** A bot the server puts in an absent player's place, before and after it gets their name. */
const STAND_IN_NAME = /(?: \[sub\]|^16C_SUB_\d+)$/
/** The server cuts a name to this many characters before it adds " [sub]". */
const STAND_IN_NAME_LENGTH = 24
/** A stand-in the server has not named yet. CS 1.3 waits until it is alive, which can take a whole round. */
const UNNAMED_STAND_IN = /^16C_SUB_\d+$/
/** A stand-in joins within this many seconds of the player whose place it takes. */
const STAND_IN_DELAY = 10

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
  /** The team the server last named for each slot. */
  private slotTeams = new Map<number, MatchTeam>()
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
  private scores: ScoreSample[] = []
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

      if (name === 'TeamInfo' && payload && payload.length >= 2) {
        this.slotTeams.set(payload[0], TEAM_NAMES[readCString(payload, 1)] ?? null)
        this.synchronizePlayers(frame, replayPlayers)
        continue
      }

      if (name === 'TeamScore' && payload) {
        this.noteScore(frame.time, payload)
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
    const same = this.samePlayers()
    const players = new Map<string, MatchPlayer>()
    // A player's own record first, so its names and slots lead the merged one.
    const records = [...this.players.values()].sort((a, b) => Number(same.has(a.ref)) - Number(same.has(b.ref)))
    for (const record of records) {
      const ref = same.get(record.ref) ?? record.ref
      const player = players.get(ref)
      if (!player) {
        players.set(ref, {
          ...record,
          userIds: [...record.userIds],
          slots: [...record.slots],
          names: [...record.names],
          models: [...record.models],
          teams: [...record.teams],
          aliases: []
        })
        continue
      }
      player.aliases!.push(record.ref)
      for (const id of record.userIds) addUnique(player.userIds, id)
      for (const slot of record.slots) addUnique(player.slots, slot)
      for (const name of record.names) addUnique(player.names, name)
      for (const model of record.models) addUnique(player.models, model)
      for (const team of record.teams) addUnique(player.teams, team)
    }
    return {
      players: [...players.values()].sort((a, b) => a.ref.localeCompare(b.ref)),
      events: this.events.map((event) => {
        if (event.type === 'player-update') return { ...event, player: same.get(event.player) ?? event.player }
        if (event.type === 'kill') {
          return {
            ...event,
            killer: event.killer === null ? null : (same.get(event.killer) ?? event.killer),
            victim: same.get(event.victim) ?? event.victim
          }
        }
        return { ...event }
      }),
      warnings,
      clock: this.clock.map((sample) => ({ ...sample })),
      scores: this.scores.map((sample) => ({ ...sample }))
    }
  }

  /**
   * References that belong to one player, each mapped to the one to keep. The
   * server adds its bots under a temporary name and names them after, and adds
   * them again when the warmup ends, so who a reference is shows only in the
   * name it settled on. Records under one name are one player unless they
   * played at the same time. A stand-in bot ("name [sub]") is the player whose
   * place it keeps, even while both are on the server for a moment.
   */
  private samePlayers(): Map<string, string> {
    const names = new Map<string, string>()
    const sides = new Map<string, MatchTeam>()
    const spans = new Map<string, { from: number; to: number }[]>()
    const holders = new Map<number, { ref: string; from: number }>()
    const leave = (slot: number, time: number): void => {
      const holder = holders.get(slot)
      if (!holder) return
      holders.delete(slot)
      const list = spans.get(holder.ref) ?? []
      list.push({ from: holder.from, to: time })
      spans.set(holder.ref, list)
    }
    for (const event of this.events) {
      if (event.type === 'map-start') for (const slot of [...holders.keys()]) leave(slot, event.time)
      if (event.type !== 'player-update') continue
      if (holders.get(event.slot)?.ref !== event.player || !event.name) leave(event.slot, event.time)
      if (!event.name) continue
      if (!holders.has(event.slot)) holders.set(event.slot, { ref: event.player, from: event.time })
      names.set(event.player, event.name)
      if (event.team) sides.set(event.player, event.team)
    }
    for (const slot of [...holders.keys()]) leave(slot, Number.POSITIVE_INFINITY)

    const together = (a: string, b: string): boolean =>
      (spans.get(a) ?? []).some((one) => (spans.get(b) ?? []).some((two) => one.from < two.to && two.from < one.to))
    const people = new Map<string, { ref: string; members: string[]; steam: boolean }[]>()
    const same = new Map<string, string>()
    // Who left just before an unnamed stand-in joined, on the same team when both teams are known.
    const taken = new Set<string>()
    const leaver = (ref: string): string => {
      const from = spans.get(ref)?.[0]?.from
      if (from === undefined) return ''
      const team = sides.get(ref)
      let best = { ref: '', name: '', to: Number.NEGATIVE_INFINITY }
      for (const [other, list] of spans) {
        const name = names.get(other) ?? ''
        if (other === ref || taken.has(other) || UNNAMED_STAND_IN.test(name)) continue
        const to = Math.max(...list.map((span) => span.to))
        const side = sides.get(other)
        if (to > from || from - to > STAND_IN_DELAY || (team && side && team !== side)) continue
        if (to > best.to) best = { ref: other, name, to }
      }
      if (best.ref) taken.add(best.ref)
      return best.name
    }
    const records = [...this.players.values()].map((player) => {
      const settled = names.get(player.ref) ?? ''
      const name = (UNNAMED_STAND_IN.test(settled) && leaver(player.ref)) || settled
      return {
        ref: player.ref,
        name: name.replace(/ \[sub\]$/, '').slice(0, STAND_IN_NAME_LENGTH),
        steam: player.steamId64 !== null,
        standIn: player.names.some((used) => STAND_IN_NAME.test(used))
      }
    })
    // People with a Steam identity, then other players, then stand-ins, so each joins who it stands for.
    const rank = (record: (typeof records)[number]): number => (record.steam ? 0 : record.standIn ? 2 : 1)
    records.sort((a, b) => rank(a) - rank(b))
    for (const record of records) {
      if (!record.name) continue
      const known = people.get(record.name) ?? []
      const match = known.find((person) =>
        record.standIn && !record.steam
          ? true
          : !record.steam && !person.steam && !person.members.some((member) => together(member, record.ref))
      )
      if (match) {
        match.members.push(record.ref)
        same.set(record.ref, match.ref)
      } else {
        known.push({ ref: record.ref, members: [record.ref], steam: record.steam })
        people.set(record.name, known)
      }
    }
    return same
  }

  /** The team of a player slot: what the server said, or else what the player's model shows. */
  private teamOf(slot: number, model?: string): MatchTeam {
    const named = this.slotTeams.get(slot)
    return named === undefined ? teamForModel(model) : named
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

  private noteScore(time: number, payload: Uint8Array) {
    const team = readCString(payload, 0)
    const at = team.length + 1
    if (at + 1 >= payload.length) return
    const side = /^ct$/i.test(team) ? 'ct' : /^terrorist$/i.test(team) ? 'terrorist' : null
    if (!side) return
    const value = payload[at] | (payload[at + 1] << 8)
    const last = this.scores[this.scores.length - 1]
    const current = last?.mapIndex === this.mapIndex ? last : { ct: 0, terrorist: 0 }
    if (last?.mapIndex === this.mapIndex && last[side] === value) return
    this.scores.push({ ct: current.ct, terrorist: current.terrorist, [side]: value, mapIndex: this.mapIndex, time })
  }

  private startMap(frame: any, mapIndex: number, mapName: string) {
    this.slots.clear()
    this.slotTeams.clear()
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
      // The next player in this slot has not been given a team yet.
      if (!name) this.slotTeams.delete(slot)

      const previous = this.slots.get(slot)
      let ref = previous?.ref
      const persistentRef = steamId64 === null ? null : `steam:${steamId64}`
      if (!ref || persistentRef !== null || (userId !== null && ref !== `demo-user:${userId}`)) {
        ref = persistentRef ?? (userId === null ? `anonymous:${++this.fallbackPlayer}` : `demo-user:${userId}`)
      }
      if (persistentRef === null) ref = this.returningPlayer(ref, slot, name, replayPlayers)
      const team = name ? this.teamOf(slot, model) : null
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

    const killerTeam = killer ? this.teamOf(killerSlot, killer.model) : null
    const victimTeam = this.teamOf(victimSlot, victim.model)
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
