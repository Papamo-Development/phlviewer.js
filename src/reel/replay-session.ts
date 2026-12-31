import { parseRoundMvp, type RoundMvp } from './announcement.ts'
import { Reader } from '../Reader.ts'
import { Replay, ReplayStream } from '../Replay/Replay.ts'
import { ReplayFrameCursor } from '../Replay/ReplayFrameCursor.ts'
import { ReplayEntitySampler } from '../Replay/ReplayEntitySampler.ts'
import type { HudText, ReplayState, WorldEffect } from '../Replay/ReplayState.ts'
import { readEntityTransform, type EntityTransform } from '../Replay/EntityTransform.ts'
import type { ExtractedMatchEvents } from '../Replay/MatchEvents.ts'
import { resolveWeaponEventEntityIndex } from '../Replay/WeaponEffects.ts'
import { playerModelName, playerModelPath } from './assets.ts'
import { teamOfModel } from './effect-rules.ts'
export { eyeHeight, viewPitchFromEntity } from './view-angles.ts'
import { heldModelOf, likelyWeapon, skinHeldModels, type SlotShot } from './held-weapon.ts'
import { KnifeAttacks, type KnifeAttack } from './knife-attacks.ts'
import { BodyScout, type ComingBodySequence } from './body-scout.ts'


type ParsedReplay = {
  length: number
  maps: any[]
  deltaDecoders: any
  customMessages: any[]
  matchEvents: ExtractedMatchEvents
  /** Every weapon event so far; a live demo's list grows. */
  weaponEvents: { time: number; weapon: string; shooter: number | null }[]
}

export type ReplayPlayerFrame = {
  entityIndex: number
  name: string
  /**
   * Player model name, such as `gign`: from userinfo, or else from the
   * entity's model folder. 1.6 Competitive characters, which the server sets
   * on the entity and not in userinfo, give `player_ct` or `player_t`.
   */
  model: string
  /** The body model's path, such as `models/player/gign/gign.mdl`; null when unknown. */
  modelPath: string | null
  transform: EntityTransform
  /** Raw entity state: sequence, frame, gaitsequence, weaponmodel, solid, usehull… */
  entity: any
  /** Third-person weapon model path, such as `models/p_ak47.mdl`. */
  weaponModel: string | null
  /** When the player last changed weapon, or null when the recording has not said. */
  weaponSince: number | null
  alive: boolean
  /**
   * The player's field of view in degrees: 90, or less while they look
   * through a scope (40 and 10 for the AWP). Worked out from the zoom sound
   * and the shots, since a recording does not carry it.
   */
  fov: number
}

/** A weapon event: the client plays the shot sound and effects from it. */
export type ReplayShot = {
  entityIndex: number
  /** Event script name, such as `ak47` for `events/ak47.sc`. */
  weapon: string
  /** Event parameters: bparam1, bparam2, iparam1… */
  args: Record<string, any>
}

/** A sound the server sent, or a sound command; times are demo times. */
export type ReplaySoundMessage =
  | {
      kind: 'sound'
      time: number
      /** Path below `sound/`, such as `player/pl_step1.wav`. */
      name: string
      volume: number
      attenuation: number
      channel: number
      entityIndex: number
      origin: [number, number, number]
      pitch: number
      stop: boolean
    }
  /** `play`/`spk` commands and SendAudio radio sentences, heard by everyone. */
  | { kind: 'local'; time: number; name: string; volume: number }
  | { kind: 'sentence'; time: number; sentence: string; entityIndex: number; pitch: number }

/** A world object with a model of its own: a thrown grenade, a dropped weapon, the bomb. */
export type ReplayObjectFrame = {
  entityIndex: number
  /** Its model path, such as `models/w_hegrenade.mdl`. */
  model: string
  transform: EntityTransform
  entity: any
}

/** World models drawn besides the players: `models/w_*.mdl`, as the game names them. */
/** The longest effect: a smoke cloud lasts about 18 seconds in CS 1.6. */
export const EFFECT_MEMORY = 20

const OBJECT_MODEL = /^models\/w_[a-z0-9_.-]+\.mdl$/
/** A stand-in weapon model with nothing in it, such as `…/p_null.mdl`. */
const EMPTY_WEAPON_MODEL = /\/p_null\.mdl$/i
const EF_NODRAW = 128

export type ReplayFrameSample = {
  time: number
  players: ReplayPlayerFrame[]
  objects: ReplayObjectFrame[]
  /**
   * Grenade effects that began since the previous sample. After a seek, also
   * those that began up to `EFFECT_MEMORY` seconds before, since a smoke
   * cloud is still there.
   */
  effects: WorldEffect[]
  /** Entity indices that fired a weapon since the previous sample. */
  shooters: number[]
  /** The weapon events behind `shooters`. */
  shots: ReplayShot[]
  /** Knife animations inferred from the server's recorded attack sounds. */
  knifeAttacks: KnifeAttack[]
  /** Body animations that start within the next moments, oldest first; see `BodyScout`. */
  comingBodies: ComingBodySequence[]
  deathNotices: ReplayState['deathNotices']
  /** Chat lines still on the screen, oldest first. */
  chatMessages: ReplayState['chatMessages']
  /** The game's message in the middle of the screen, such as "Terrorists Win!"; null when there is none. */
  announcement: ReplayState['hudMessages'][number] | null
  /** The server's messages on the HUD at this time, one per channel. */
  hudTexts: HudText[]
  /** The round's winner and MVP while the server's message is up. */
  roundMvp: (RoundMvp & { expiresAt: number; channel: number }) | null
  hud: {
    /** Health by player index; players with no message yet are missing. */
    health: Record<number, number>
    scores: { ct: number; terrorist: number }
    /** Seconds left on the round (or freeze time) clock; null before the first. */
    roundTimeLeft: number | null
    bombPlanted: boolean
  }
}

const roundMvpAt = (texts: ReplayState['hudTexts'], time: number): ReplayFrameSample['roundMvp'] => {
  for (const { text, expiresAt, channel } of Object.values(texts)) {
    const mvp = expiresAt > time ? parseRoundMvp(text) : null
    if (mvp) return { ...mvp, expiresAt, channel }
  }
  return null
}

/** The game's own "Terrorists Win!" and "Counter-Terrorists Win!" centre texts. */
const WIN_TOKENS = new Set(['#Terrorists_Win', '#CTs_Win'])
/** A centre text lasts this long, and the MVP message follows a win within this. */
const ANNOUNCEMENT_SECONDS = 3
const MVP_FOLLOWS_WITHIN = 0.3

/**
 * The centre text to show. A server that sends the MVP message hides the
 * game's win text from its players, so a recording that has shown an MVP
 * message does not get the win text either; before the first one, the win
 * text waits a moment for the MVP message that would replace it.
 */
const announcementAt = (state: ReplayState, time: number): ReplayFrameSample['announcement'] => {
  const announcement = state.hudMessages.find((message) => message.expiresAt > time) ?? null
  if (!announcement || !WIN_TOKENS.has(announcement.token)) return announcement
  if (time < announcement.expiresAt - ANNOUNCEMENT_SECONDS + MVP_FOLLOWS_WITHIN) return null
  return Object.values(state.hudTexts).some(({ text }) => parseRoundMvp(text)) ? null : announcement
}

/**
 * Plays a parsed demo forward in time. Seeking restores the nearest ten-second
 * chunk snapshot and replays frames up to the target, so a clip can start
 * anywhere without decoding the whole match again.
 */
export class ReplaySession {
  /** The first map's name; empty until a live demo's loading part has arrived. */
  get mapName(): string {
    return this.parsed.maps[0]?.name ?? ''
  }
  /** The demo's network protocol: 45 for CS 1.3, 47 and 48 for CS 1.6; 0 when unknown. */
  netProtocol = 0
  /** Seconds that can be played; grows while a live demo is still arriving. */
  get length(): number {
    return this.parsed.length
  }
  get matchEvents(): ExtractedMatchEvents {
    return this.parsed.matchEvents
  }
  private stream: ReplayStream | null = null
  private readonly parsed: ParsedReplay
  private state: ReplayState | null = null
  private sampler: ReplayEntitySampler | null = null
  private mapIndex = 0
  private seenWeaponEvents = 0
  private seenEffects = 0
  /**
   * User message definitions for decoding. Object.assign keeps the named
   * `maxPlayers` and `isHltv` entries that an array spread would drop.
   */
  private readonly customMessages: any
  private soundRecorder: ReplaySoundMessage[] | null = null
  private readonly knifeAttacks = new KnifeAttacks()
  private scout: BodyScout | null = null

  private constructor(parsed: ParsedReplay) {
    this.parsed = parsed
    this.customMessages = Object.assign([], parsed.customMessages)
  }

  static fromBuffer(buffer: ArrayBuffer): ReplaySession {
    const session = new ReplaySession(Replay.parseIntoChunks(buffer) as ParsedReplay)
    if (buffer.byteLength >= 16) session.netProtocol = new DataView(buffer).getUint32(12, true)
    return session
  }

  /**
   * A session on a demo that is still being recorded. It is empty until
   * `append` has delivered the loading part (`mapName` is then set), and
   * `length` grows as later bytes arrive.
   */
  static live(): ReplaySession {
    const stream = new ReplayStream()
    const session = new ReplaySession(stream.parsed as ParsedReplay)
    session.stream = stream
    return session
  }

  /**
   * Adds the next bytes of a live demo, in any split. Returns true when more
   * of the match became playable.
   */
  append(bytes: Uint8Array): boolean {
    const stream = this.stream
    if (!stream) throw new Error('This replay is not live')
    const grew = stream.append(bytes)
    if (this.netProtocol === 0 && stream.parsed.header) this.netProtocol = stream.parsed.header.netProtocol ?? 0
    // Seeking decodes with this copy, so it needs the message definitions that arrived since.
    Object.assign(this.customMessages, stream.parsed.customMessages)
    return grew
  }

  /** How many bytes of a live demo have arrived; the next request starts here. */
  get byteLength(): number {
    return this.stream?.byteLength ?? 0
  }

  /** False while a live demo is still being recorded. */
  get complete(): boolean {
    return this.stream ? this.stream.finished : true
  }

  /** Every model the demo's current map precached, as the server named them. */
  get modelNames(): string[] {
    return (this.resources.models ?? []).map((model: any) => String(model.name ?? ''))
  }

  /** The model of an entity attached to `player`, when it is a weapon model. The demo does not always carry the entity's move type, so the attachment alone decides. */
  private carriedModel(state: ReplayState, player: number): string | null {
    for (let index = state.maxPlayers + 1; index < state.entities.length; index++) {
      const entity = state.entities[index]
      if (!entity || entity.aiment !== player) continue
      const name = this.resources.models.find((model: any) => model.index === entity.modelindex)?.name
      if (typeof name === 'string' && /\/p(_[^/]*)?\.mdl$/i.test(name.replace(/\\/g, '/'))) return name
    }
    return null
  }

  private shotsBySlot = new Map<number, SlotShot[]>()
  private shotsRead = 0
  private skins: { resources: unknown; models: Map<string, string[]> } | null = null

  /**
   * The weapon model of a player whose gun the recording left out. A snapshot
   * holds at most 256 entities, so on a map with many props the entity that
   * carries a skin does not fit; the player's pose and shots still tell.
   */
  private missingModel(slot: number, entity: any, time: number, model: string): string | null {
    const events = this.parsed.weaponEvents
    for (; this.shotsRead < events.length; this.shotsRead++) {
      const { time: shotTime, weapon, shooter } = events[this.shotsRead]
      if (shooter === null || !weapon) continue
      const shots = this.shotsBySlot.get(shooter) ?? []
      shots.push({ time: shotTime, weapon })
      this.shotsBySlot.set(shooter, shots)
    }
    if (this.skins?.resources !== this.resources) {
      this.skins = { resources: this.resources, models: skinHeldModels(this.modelNames) }
    }
    const skins = this.skins!.models
    const weapon = likelyWeapon({
      sequence: Number(entity.sequence),
      time,
      shots: this.shotsBySlot.get(slot) ?? [],
      deaths: this.deathsOf(slot),
      skinned: new Set(skins.keys()),
      team: teamOfModel(model)
    })
    // A flinch shows no weapon: the player still has the one from just before.
    if (weapon === null) return this.lastMissing.get(slot) ?? null
    const held = heldModelOf(weapon, skins)
    this.lastMissing.set(slot, held)
    return held
  }

  private readonly lastMissing = new Map<number, string>()
  private deaths: { of: ExtractedMatchEvents; bySlot: Map<number, number[]> } | null = null

  private deathsOf(slot: number): readonly number[] {
    if (this.deaths?.of !== this.matchEvents) {
      const bySlot = new Map<number, number[]>()
      for (const event of this.matchEvents.events) {
        if (event.type === 'kill') bySlot.set(event.victimSlot, [...(bySlot.get(event.victimSlot) ?? []), event.time])
      }
      this.deaths = { of: this.matchEvents, bySlot }
    }
    return this.deaths!.bySlot.get(slot) ?? []
  }

  private get resources(): any {
    return this.parsed.maps[this.mapIndex].resources
  }

  private decode(reader: Reader): any {
    const frame = Replay.readFrame(reader, this.parsed.deltaDecoders, this.customMessages)
    this.collectSounds(frame, this.soundRecorder)
    return frame
  }

  /**
   * Collects sound messages from every frame decoded until `stop()` is
   * called; `messages` grows as frames decode. Frames decode a little ahead
   * of `sample()`, so take them by time.
   */
  recordSounds(): { messages: readonly ReplaySoundMessage[]; stop: () => void } {
    const recorded: ReplaySoundMessage[] = []
    this.soundRecorder = recorded
    return {
      messages: recorded,
      stop: () => {
        if (this.soundRecorder === recorded) this.soundRecorder = null
      }
    }
  }

  private collectSounds(frame: any, into: ReplaySoundMessage[] | null): void {
    if (frame.type >= 2 || !Array.isArray(frame.data)) return
    for (const message of frame.data) {
      if (message.type === 6) {
        const data = message.data
        // Flag 16 marks a sentence index rather than a sound index.
        if (data.flags & 16) continue
        const name = this.resources.sounds?.find((sound: any) => sound.index === data.soundIndex)?.name
        if (!name || /common[\\/]null\.wav$/i.test(name)) continue
        const sound: ReplaySoundMessage & { kind: 'sound' } = {
          kind: 'sound',
          time: frame.time,
          name: String(name).replace(/^[*!#]/, '').replace(/\\/g, '/'),
          volume: data.volume,
          attenuation: data.attenuation,
          channel: data.channel,
          entityIndex: data.entityIndex,
          origin: [data.xPosition, data.yPosition, data.zPosition],
          pitch: data.pitch || 100,
          stop: (data.flags & 32) !== 0
        }
        this.knifeAttacks.add(sound)
        into?.push(sound)
      } else if (into && message.type === 9) {
        for (const command of message.data?.commands ?? []) {
          const func = String(command.func ?? '').toLowerCase()
          if ((func === 'play' || func === 'spk' || func === 'speak' || func === 'playvol') && command.params[0]) {
            const volume = func === 'playvol' ? Number.parseFloat(command.params[1]) : 1
            const name = String(command.params[0]).replace(/\\/g, '/')
            into.push({
              kind: 'local',
              time: frame.time,
              name: /\.wav$/i.test(name) ? name : `${name}.wav`,
              volume: Number.isFinite(volume) ? volume : 1
            })
          }
        }
      } else if (into && message.type >= 64 && message.data?.name === 'SendAudio') {
        const payload = message.data.payload as Uint8Array | undefined
        if (!payload || payload.length < 3) continue
        let end = 1
        while (end < payload.length && payload[end] !== 0) end++
        const sentence = String.fromCharCode(...payload.subarray(1, end))
        const pitch = end + 2 < payload.length ? payload[end + 1] | (payload[end + 2] << 8) : 100
        into.push({ kind: 'sentence', time: frame.time, sentence, entityIndex: payload[0], pitch: pitch || 100 })
      }
    }
  }

  seek(time: number): void {
    const maps = this.parsed.maps
    let mapIndex = 0
    let chunkIndex = 0
    for (let m = 0; m < maps.length; m++) {
      maps[m].chunks.forEach((chunk: any, c: number) => {
        if (chunk.startTime <= time) {
          mapIndex = m
          chunkIndex = c
        }
      })
    }
    this.mapIndex = mapIndex
    this.lastMissing.clear()
    const chunk = maps[mapIndex].chunks[chunkIndex]
    const state: ReplayState = chunk.state.clone()
    const reader: Reader = chunk.reader
    reader.seek(0)
    while (reader.tell() < reader.length()) {
      const offset = reader.tell()
      const frame = this.decode(reader)
      if (frame.time > time) {
        reader.seek(offset)
        break
      }
      state.feedFrame(frame, this.resources.models, this.resources.sounds, this.resources.events)
    }

    const cursor = new ReplayFrameCursor(
      maps,
      (buffer) => new Reader(buffer),
      (frameReader: Reader) => this.decode(frameReader)
    )
    cursor.seek({ mapIndex, chunkIndex, offset: reader.tell() })
    // The scout reads ahead on its own copy; its frames record no sounds.
    const ahead = new ReplayFrameCursor(
      maps,
      (buffer) => new Reader(buffer),
      (frameReader: Reader) => Replay.readFrame(frameReader, this.parsed.deltaDecoders, this.customMessages)
    )
    ahead.seek({ mapIndex, chunkIndex, offset: reader.tell() })
    this.scout = new BodyScout(state.clone(), maps, () => ahead.read())
    this.state = state
    const objectModels = maps.map((map: any) => new Set<number>(
      (map.resources?.models ?? [])
        .filter((model: any) => OBJECT_MODEL.test(String(model.name ?? '').replace(/\\/g, '/').toLowerCase()))
        .map((model: any) => model.index)
    ))
    this.sampler = new ReplayEntitySampler(maps, cursor, state, time, mapIndex, objectModels)
    // Frames decoded while restoring the snapshot belong before this seek.
    this.knifeAttacks.reset()
    this.seenWeaponEvents = state.weaponEvents.length
    const firstEffect = state.effects.findIndex((effect) => effect.time >= time - EFFECT_MEMORY)
    this.seenEffects = firstEffect < 0 ? state.effects.length : firstEffect
  }

  /** Samples the replay at `time`; times must not go backwards without a seek. */
  sample(time: number): ReplayFrameSample {
    if (!this.sampler || !this.state) this.seek(time)
    const transforms = (this.sampler as ReplayEntitySampler).sample(time)
    const state = this.state as ReplayState

    const shooters = new Set<number>()
    const shots: ReplayShot[] = []
    for (const event of state.weaponEvents.slice(this.seenWeaponEvents)) {
      const index = resolveWeaponEventEntityIndex(event, state.entities)
      if (index === null) continue
      shooters.add(index)
      const resource = this.resources.events?.find((candidate: any) => candidate.index === event.index)?.name
      const weapon = String(resource ?? '').replace(/\\/g, '/').match(/events\/([^/]+)\.sc$/i)?.[1]?.toLowerCase()
      if (weapon) shots.push({ entityIndex: index, weapon, args: event.delta ?? {} })
    }
    this.seenWeaponEvents = state.weaponEvents.length

    const players: ReplayPlayerFrame[] = []
    for (let index = 1; index <= state.maxPlayers; index++) {
      let transform = transforms[index]
      let entity = state.entities[index]
      const info = state.players[index]
      // The body of a dead player the server no longer sends, or sends hidden,
      // lies where it fell, held on the last frame of its death.
      const body = state.corpses[index]
      const corpse = Boolean(body) &&
        (!transform || !entity || (entity.solid === 0 && (Number(entity.effects) & EF_NODRAW) !== 0))
      if (corpse) {
        transform = readEntityTransform(body) ?? undefined
        entity = { ...body, frame: 255 }
      }
      if (!transform || !entity || !info) continue
      let weaponModel: string | null =
        this.resources.models.find((model: any) => model.index === entity.weaponmodel)?.name ??
        null
      // A server that draws weapon skins itself gives the player an empty
      // weapon model and hangs the skin's model on an entity that follows
      // them; that entity then says what the player holds.
      const entityModel = String(
        this.resources.models.find((model: any) => model.index === entity.modelindex)?.name ?? ''
      ).replace(/\\/g, '/').toLowerCase()
      const bodyModel = /^models\/.+\.mdl$/.test(entityModel) ? entityModel : null
      const infoModel = String(info.model ?? '').toLowerCase()
      const model = infoModel || (bodyModel ? playerModelName(bodyModel) : '')
      if (weaponModel && EMPTY_WEAPON_MODEL.test(weaponModel)) {
        weaponModel = this.carriedModel(state, index) ??
          (entity.solid !== 0 ? this.missingModel(index, entity, time, model) : null)
      }
      players.push({
        entityIndex: index,
        name: String(info.name ?? ''),
        model,
        modelPath: bodyModel ?? (infoModel ? playerModelPath(infoModel) : null),
        transform,
        entity,
        weaponModel,
        weaponSince: state.weaponSince[index] ?? null,
        // Dead players are non-solid in HLTV snapshots.
        alive: entity.solid !== 0,
        fov: entity.solid !== 0 && state.playerFovs[index] > 0 ? state.playerFovs[index] : 90
      })
    }

    const effects = state.effects.slice(this.seenEffects).filter((effect) => effect.time <= time)
    this.seenEffects += effects.length
    const objects: ReplayObjectFrame[] = []
    for (let index = state.maxPlayers + 1; index < transforms.length; index++) {
      const transform = transforms[index]
      const entity = state.entities[index]
      if (!transform || !entity) continue
      const model = String(
        this.resources.models.find((candidate: any) => candidate.index === entity.modelindex)?.name ?? ''
      ).replace(/\\/g, '/').toLowerCase()
      if (OBJECT_MODEL.test(model)) objects.push({ entityIndex: index, model, transform, entity })
    }

    return {
      time,
      players,
      objects,
      effects,
      shooters: [...shooters],
      shots,
      knifeAttacks: this.knifeAttacks.take(time),
      comingBodies: this.scout?.ahead(time) ?? [],
      deathNotices: state.deathNotices.filter((notice) => notice.expiresAt >= time),
      chatMessages: state.chatMessages.filter((message) => message.expiresAt >= time),
      hudTexts: Object.values(state.hudTexts).filter((text) => text.startedAt <= time && text.expiresAt >= time),
      roundMvp: roundMvpAt(state.hudTexts, time),
      announcement: announcementAt(state, time),
      hud: {
        health: { ...state.hud.health },
        scores: { ...state.hud.scores },
        roundTimeLeft:
          state.lastRoundTime === null ? null : Math.max(0, state.lastRoundTime - (time - state.lastRoundTimeAt)),
        bombPlanted: state.hud.bombPlantedAt !== null && state.hud.bombPlantedAt <= time
      }
    }
  }
}
