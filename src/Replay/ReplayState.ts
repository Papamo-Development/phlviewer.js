import { SVC } from './FrameDataReader'
import { hasText, localizeText } from './TextMessages'
import { resolveWeaponEventEntityIndex } from './WeaponEffects'
import {
  isPlayerEntityIndex,
  isPlausiblePlayerEntityDelta,
  mergeEntityState,
  removeEntitiesWithoutReplacement
} from './EntityStateUpdates.ts'
import { decodeUtf8Bytes } from './Utf8.ts'

export type DeathNotice = {
  killerIndex: number
  victimIndex: number
  killerName: string
  victimName: string
  killerTeam: 'ct' | 'terrorist' | null
  victimTeam: 'ct' | 'terrorist' | null
  weapon: string
  headshot: boolean
  teamKill: boolean
  expiresAt: number
}

export type ChatMessage = {
  senderIndex: number
  senderName: string
  senderTeam: DeathNotice['killerTeam']
  text: string
  expiresAt: number
}

/**
 * A server message drawn on the HUD (TE_TEXTMESSAGE, the `hudmessage` of
 * server plugins), with everything the game needs to draw it.
 */
export type HudText = {
  channel: number
  text: string
  startedAt: number
  expiresAt: number
  /** Place on the screen from 0 to 1; -1 is centred, other negatives count from the far edge. */
  x: number
  y: number
  /** 0 fades in and out, 1 also flickers, 2 writes the text out letter by letter. */
  effect: number
  color: [number, number, number]
  /** The flicker's colour, or the colour of the letter being written. */
  effectColor: [number, number, number]
  /** Seconds; with effect 2 the fade-in is per letter. */
  fadeIn: number
  hold: number
  fadeOut: number
  effectTime: number
}

export type HudMessage = {
  /** The game's own name for the message, such as `#CTs_Win`, or plain text. */
  token: string
  text: string
  expiresAt: number
}

const readStrings = (payload: Uint8Array, start: number) => {
  const strings: string[] = []
  for (let index = start; index < payload.length;) {
    let end = index
    while (end < payload.length && payload[end] !== 0) end++
    strings.push(new TextDecoder().decode(payload.slice(index, end)).replace(/[\x01-\x04]/g, ''))
    index = end + 1
  }
  return strings
}

const getTeam = (model?: string): DeathNotice['killerTeam'] => {
  if (/^(?:urban|gsg9|gign|sas|vip|spetsnaz)$/i.test(model ?? '')) return 'ct'
  if (/^(?:terror|leet|arctic|guerilla|militia)$/i.test(model ?? '')) return 'terrorist'
  return null
}

const DEFAULT_FOV = 90
const EF_NODRAW = 128
const WEAPON_FOV_CYCLES: Record<string, number[]> = {
  aug: [90, 55],
  awp: [90, 40, 10],
  g3sg1: [90, 40, 15],
  scout: [90, 40, 15],
  sg550: [90, 40, 15],
  sg552: [90, 55]
}

const BOLT_ACTION_ZOOM_RESUME_DELAYS: Record<string, number> = {
  awp: 1.45,
  scout: 1.25
}

type ZoomResume = {
  fov: number
  readyAt: number
  weapon: string
}

const weaponNameFromModel = (modelName = '') => {
  const path = modelName.replace(/\\/g, '/')
  return (
    path.match(/models\/(?:p|v)_(?:shield_)?([^/]+)\.mdl$/i)?.[1] ??
    // A skin: models/<set>/<weapon>/<hash>/p.mdl.
    path.match(/\/([a-z0-9]+)\/[a-f0-9]{8,}\/[pv]\.mdl$/i)?.[1] ??
    ''
  ).toLowerCase()
}

const normalizeFov = (fov: unknown) => Number.isFinite(fov) && Number(fov) > 0
  ? Number(fov)
  : DEFAULT_FOV

const readDeathMessage = (payload: Uint8Array) => {
  if (payload.length < 4) return null
  let weapon = ''
  for (let index = 3; index < payload.length && payload[index] !== 0; index++) {
    weapon += String.fromCharCode(payload[index])
  }
  return {
    killerIndex: payload[0],
    victimIndex: payload[1],
    headshot: payload[2] !== 0,
    weapon: weapon.toLowerCase()
  }
}

const readSayText = (payload: Uint8Array) => {
  if (payload.length < 2) return null
  const strings = readStrings(payload, 1)
  const [format = '', name = '', message = ''] = strings
  return format ? { senderIndex: payload[0], format, senderName: name.trim(), message } : null
}

const formatSayText = (format: string, name: string, message: string) => {
  const templates: Record<string, string> = {
    '#Cstrike_Chat_CT': `(Counter-Terrorist) ${name} :  ${message}`,
    '#Cstrike_Chat_T': `(Terrorist) ${name} :  ${message}`,
    '#Cstrike_Chat_CT_Dead': `*DEAD*(Counter-Terrorist) ${name} :  ${message}`,
    '#Cstrike_Chat_T_Dead': `*DEAD*(Terrorist) ${name} :  ${message}`,
    '#Cstrike_Chat_Spec': `(Spectator) ${name} :  ${message}`,
    '#Cstrike_Chat_All': `${name} :  ${message}`,
    '#Cstrike_Chat_AllDead': `*DEAD* ${name} :  ${message}`,
    '#Cstrike_Chat_AllSpec': `*SPEC* ${name} :  ${message}`
  }
  return (templates[format] ?? format)
    .replace(/[\r\n]+/g, '')
    .trim()
}

/** What a spectator's HUD can know from an HLTV demo. */
export type HudState = {
  /** Health by player index, from the `HLTV` message (health | 0x80). */
  health: Record<number, number>
  scores: { ct: number; terrorist: number }
  bombPlantedAt: number | null
}

const emptyHudState = (): HudState => ({ health: {}, scores: { ct: 0, terrorist: 0 }, bombPlantedAt: null })

const readMessageString = (payload: Uint8Array, start: number): [string, number] => {
  let end = start
  while (end < payload.length && payload[end] !== 0) end++
  return [String.fromCharCode(...payload.subarray(start, end)), end + 1]
}

/**
 * A grenade's mark on the world, as the demo records it: the engine's
 * explosion and smoke sprites (TE_EXPLOSION, TE_SMOKE), a smoke grenade's
 * createsmoke event, and a flashbang's detonation sound. The client draws the
 * flash and the smoke cloud itself, so the demo only says where and when.
 */
const FLASHBANG_SOUND = /(^|\/)flashbang-[12]\.wav$|^16competitive\/flashbang\/[^/]+\/action\.wav$/i

export type WorldEffect =
  | { kind: 'sprite'; time: number; position: number[]; sprite: string; scale: number; frameRate: number; additive: boolean }
  | { kind: 'flashbang' | 'smoke-grenade'; time: number; position: number[] }
  /**
   * TE_FIREFIELD: `count` sprites scattered in a cube of half-size `radius`
   * (flat when `flags` has 16, TEFIRE_FLAG_PLANAR), each living `life` seconds.
   * The 1.6 Competitive plugin builds its smoke grenade cloud from these.
   */
  /**
   * TE_BLOODSPRITE: a hit on a player. `spray` plays once at the wound and
   * `amount` (about a tenth of the damage) sets its size and how many `drop`
   * sprites fall from it. `color` is an index into the game palette.
   */
  | { kind: 'blood'; time: number; position: number[]; spray: string; drop: string; color: number; amount: number }
  /**
   * TE_GLOWSPRITE: a light that shows for `life` seconds and then fades, such
   * as the red flash of a planted bomb. `brightness` runs from 0 to 1.
   */
  | { kind: 'glow'; time: number; position: number[]; sprite: string; scale: number; life: number; brightness: number }
  | { kind: 'field'; time: number; position: number[]; sprite: string; radius: number; count: number; flags: number; life: number }

export class ReplayState {
  cameraPos: any[]
  cameraRot: any[]
  cameraFov: number
  entities: any[]
  playerFovs: number[]
  playerZoomResumes: Array<ZoomResume | undefined>
  players: any[]
  decals: any[]
  weaponEvents: any[]
  deathNotices: DeathNotice[]
  chatMessages: ChatMessage[]
  hudMessages: HudMessage[]
  /** The server's text on the HUD (TE_TEXTMESSAGE) by channel; a new one replaces the last. */
  hudTexts: Record<number, HudText>
  brokenBrushPositions: number[][]
  effects: WorldEffect[]
  /**
   * The last drawn state of each dead player, by slot. The server stops
   * sending a dead player a few seconds after the death, while the game keeps
   * the body on the ground until the next round.
   */
  corpses: any[]
  lastRoundTime: number | null
  lastRoundTimeAt: number
  maxPlayers: number
  entityBaselines: any[]
  hud: HudState
  /** When each player last changed weapon, by player index. */
  weaponSince: Array<number | null | undefined>

  constructor(obj: any | null = null) {
    if (obj) {
      this.cameraPos = JSON.parse(JSON.stringify(obj.cameraPos))
      this.cameraRot = JSON.parse(JSON.stringify(obj.cameraRot))
      this.cameraFov = normalizeFov(obj.cameraFov)
      this.entities = JSON.parse(JSON.stringify(obj.entities))
      this.playerFovs = JSON.parse(JSON.stringify(obj.playerFovs ?? []))
      this.playerZoomResumes = JSON.parse(JSON.stringify(obj.playerZoomResumes ?? []))
      this.players = JSON.parse(JSON.stringify(obj.players ?? []))
      this.decals = JSON.parse(JSON.stringify(obj.decals ?? []))
      this.weaponEvents = JSON.parse(JSON.stringify(obj.weaponEvents ?? []))
      this.deathNotices = JSON.parse(JSON.stringify(obj.deathNotices ?? []))
      this.chatMessages = JSON.parse(JSON.stringify(obj.chatMessages ?? []))
      this.hudMessages = JSON.parse(JSON.stringify(obj.hudMessages ?? []))
      this.hudTexts = JSON.parse(JSON.stringify(obj.hudTexts ?? {}))
      this.brokenBrushPositions = JSON.parse(JSON.stringify(obj.brokenBrushPositions ?? []))
      this.effects = JSON.parse(JSON.stringify(obj.effects ?? []))
      this.lastRoundTime = obj.lastRoundTime ?? null
      this.lastRoundTimeAt = obj.lastRoundTimeAt ?? 0
      this.maxPlayers = obj.maxPlayers ?? 32
      this.entityBaselines = JSON.parse(JSON.stringify(obj.entityBaselines ?? []))
      this.hud = JSON.parse(JSON.stringify(obj.hud ?? emptyHudState()))
      this.weaponSince = [...(obj.weaponSince ?? [])]
      // Entity states are replaced, never changed, so the copy shares them.
      this.corpses = [...(obj.corpses ?? [])]
    } else {
      this.cameraPos = [0, 0, 0]
      this.cameraRot = [0, 0, 0]
      this.cameraFov = DEFAULT_FOV
      this.entities = []
      this.playerFovs = []
      this.playerZoomResumes = []
      this.players = []
      this.decals = []
      this.weaponEvents = []
      this.deathNotices = []
      this.chatMessages = []
      this.hudMessages = []
      this.hudTexts = {}
      this.brokenBrushPositions = []
      this.effects = []
      this.lastRoundTime = null
      this.lastRoundTimeAt = 0
      this.maxPlayers = 32
      this.entityBaselines = []
      this.hud = emptyHudState()
      this.weaponSince = []
      this.corpses = []
    }
  }

  private addRadioMessage(
    senderIndex: number,
    radioText: string,
    time: number,
    dedupe = false,
    senderNameOverride = ''
  ) {
    const sender = senderIndex > 0 ? this.players[senderIndex] : undefined
    const senderName = sender?.name?.trim() || senderNameOverride.trim()
    if (!senderName || !radioText) return

    this.chatMessages = this.chatMessages.filter((entry) => entry.expiresAt >= time)
    if (dedupe && this.chatMessages.some((entry) =>
      entry.text === `${senderName} (RADIO): ${radioText}` &&
      entry.expiresAt >= time + 4.5
    )) return

    this.chatMessages.push({
      senderIndex,
      senderName,
      senderTeam: getTeam(sender?.model),
      text: `${senderName} (RADIO): ${radioText}`,
      expiresAt: time + 5
    })
    if (this.chatMessages.length > 5) this.chatMessages.shift()
  }

  private getWeaponName(entityIndex: number, modelResources: any[]) {
    const weaponModelIndex = this.entities[entityIndex]?.weaponmodel
    const modelName = modelResources.find((model: any) => model.index === weaponModelIndex)?.name
    return weaponNameFromModel(modelName)
  }

  private resumeReadyZooms(time: number, modelResources: any[]) {
    this.playerZoomResumes.forEach((resume, entityIndex) => {
      if (!resume || time < resume.readyAt) return
      if (this.getWeaponName(entityIndex, modelResources) === resume.weapon) {
        this.playerFovs[entityIndex] = resume.fov
      }
      delete this.playerZoomResumes[entityIndex]
    })
  }

  private handleBoltActionShot(entityIndex: number, weapon: string, time: number, modelResources: any[]) {
    const resumeDelay = BOLT_ACTION_ZOOM_RESUME_DELAYS[weapon]
    if (!resumeDelay) return

    if (this.getWeaponName(entityIndex, modelResources) !== weapon) return
    const currentFov = normalizeFov(this.playerFovs[entityIndex])
    if (currentFov === DEFAULT_FOV) return

    this.playerFovs[entityIndex] = DEFAULT_FOV
    this.playerZoomResumes[entityIndex] = {
      fov: currentFov,
      readyAt: time + resumeDelay,
      weapon
    }
  }

  /** A smoke grenade going off: the client builds the cloud from this event alone. */
  private noteSmokeGrenade(event: any, time: number, eventResources: any[]) {
    const name = String(eventResources.find((resource: any) => resource.index === event.index)?.name ?? '')
    if (!/(^|[\\/])createsmoke\.sc$/i.test(name)) return
    // Only the first event makes the cloud; the game repeats it with bparam2 set.
    if (event.delta?.bparam2) return
    const origin = [event.delta?.['origin[0]'], event.delta?.['origin[1]'], event.delta?.['origin[2]']].map(Number)
    if (origin.every(Number.isFinite)) this.effects.push({ kind: 'smoke-grenade', time, position: origin })
  }

  /** When an event happened, its weapon (`ak47` for `events/ak47.sc`) and the entity that fired. */
  private describeShot(event: any, time: number, eventResources: any[]): { time: number; weapon: string; shooter: number | null } {
    const resourceName = eventResources.find((resource: any) => resource.index === event.index)?.name ?? ''
    const weapon = resourceName
      .replace(/\\/g, '/')
      .match(/events\/([^/]+)\.sc$/i)?.[1]
      ?.toLowerCase() ?? ''
    return { time, weapon, shooter: resolveWeaponEventEntityIndex(event, this.entities) }
  }

  private handleWeaponEvent(event: any, time: number, modelResources: any[], eventResources: any[]) {
    const { weapon, shooter } = this.describeShot(event, time, eventResources)
    if (shooter === null) return
    this.handleBoltActionShot(shooter, weapon, time, modelResources)
  }

  feedFrame(
    frame: any,
    modelResources: any[] = [],
    soundResources: any[] = [],
    eventResources: any[] = []
  ) {
    this.resumeReadyZooms(frame.time, modelResources)
    switch (frame.type) {
      case 0:
      case 1: {
        this.cameraPos[0] = frame.camera.position[0]
        this.cameraPos[1] = frame.camera.position[1]
        this.cameraPos[2] = frame.camera.position[2]

        this.cameraRot[0] = frame.camera.orientation[0]
        this.cameraRot[1] = frame.camera.orientation[1]
        this.cameraRot[2] = frame.camera.orientation[2]

        for (const message of frame.data) {
          if (message.type === SVC.SERVERINFO && Number.isInteger(message.data?.maxPlayers)) {
            this.maxPlayers = message.data.maxPlayers
            continue
          }
          if (message.type === SVC.SPAWNBASELINE) {
            this.entityBaselines = JSON.parse(JSON.stringify(message.data.entities ?? []))
            continue
          }
          if (message.type >= 64 && message.data?.name === 'HLTV') {
            // ReGameDLL sends [player, health | DRC_FLAG_FACEPLAYER] to
            // spectators; player 0 means everyone. Without the flag the byte
            // is the player's FOV instead.
            const payload = message.data.payload as Uint8Array | undefined
            if (payload && payload.length >= 2 && payload[1] & 0x80) {
              const health = payload[1] & 0x7f
              if (payload[0] === 0) {
                for (let index = 1; index <= this.maxPlayers; index++) this.hud.health[index] = health
              } else {
                this.hud.health[payload[0]] = health
              }
            }
          }
          if (message.type >= 64 && message.data?.name === 'TeamScore') {
            const payload = message.data.payload as Uint8Array | undefined
            if (payload) {
              const [team, next] = readMessageString(payload, 0)
              if (next + 1 < payload.length) {
                const score = payload[next] | (payload[next + 1] << 8)
                if (/^ct$/i.test(team)) this.hud.scores.ct = score
                else if (/^terrorist$/i.test(team)) this.hud.scores.terrorist = score
              }
            }
          }
          if (message.type >= 64 && message.data?.name === 'TextMsg') {
            const payload = message.data.payload as Uint8Array | undefined
            if (payload && readMessageString(payload, 1)[0] === '#Bomb_Planted') this.hud.bombPlantedAt = frame.time
          }
          if (message.type >= 64 && message.data?.name === 'SetFOV') {
            this.cameraFov = normalizeFov(message.data.payload?.[0])
            continue
          }
          if (message.type >= 64 && message.data?.name === 'RoundTime') {
            const payload = message.data.payload as Uint8Array | undefined
            if (payload && payload.length >= 2) {
              const roundTime = payload[0] | payload[1] << 8
              const repeatedRoundTimer = this.lastRoundTime === roundTime && frame.time - this.lastRoundTimeAt > 10
              if (
                repeatedRoundTimer ||
                (this.lastRoundTime !== null && roundTime > this.lastRoundTime + 2)
              ) {
                this.brokenBrushPositions = []
                this.hud.bombPlantedAt = null
                this.corpses = []
              }
              this.lastRoundTime = roundTime
              this.lastRoundTimeAt = frame.time
            }
            continue
          }
          if (message.type === SVC.CLIENTDATA && Number.isFinite(message.data?.clientData?.fov)) {
            this.cameraFov = normalizeFov(message.data.clientData.fov)
          }
          if (message.type === SVC.SOUND) {
            const soundName = soundResources.find((sound: any) => sound.index === message.data.soundIndex)?.name ?? ''
            // Stock, 1.6 Competitive default (16competitive/default/) or a skin's own detonation sound.
            if (FLASHBANG_SOUND.test(soundName.replace(/\\/g, '/')) && Number.isFinite(message.data.xPosition)) {
              this.effects.push({
                kind: 'flashbang',
                time: frame.time,
                position: [message.data.xPosition, message.data.yPosition, message.data.zPosition]
              })
            }
            if (/^weapons[\\/]zoom\.wav$/i.test(soundName)) {
              const entityIndex = message.data.entityIndex
              const cycle = WEAPON_FOV_CYCLES[this.getWeaponName(entityIndex, modelResources)]
              if (cycle) {
                delete this.playerZoomResumes[entityIndex]
                const current = normalizeFov(this.playerFovs[entityIndex])
                const currentIndex = cycle.indexOf(current)
                this.playerFovs[entityIndex] = cycle[(currentIndex + 1) % cycle.length]
              }
            }
          }
          if (message.type >= 64 && message.data?.name === 'DeathMsg') {
            const death = readDeathMessage(message.data.payload)
            if (death) {
              // HLTV demos can omit an unreliable weapon event even though the
              // reliable death message survives. Treat a matching AWP/scout
              // kill as the shot so the shooter's scope still cycles.
              this.handleBoltActionShot(death.killerIndex, death.weapon, frame.time, modelResources)
              const killer = this.players[death.killerIndex]
              const victim = this.players[death.victimIndex]
              this.deathNotices = this.deathNotices.filter((notice) => notice.expiresAt >= frame.time)
              this.deathNotices.push({
                ...death,
                killerName: killer?.name ?? '',
                victimName: victim?.name ?? (death.victimIndex === 255 ? death.weapon : ''),
                killerTeam: getTeam(killer?.model),
                victimTeam: getTeam(victim?.model),
                teamKill: death.weapon === 'teammate',
                expiresAt: frame.time + 6
              })
              if (this.deathNotices.length > 4) this.deathNotices.shift()
            }
            continue
          }
          if (message.type >= 64 && message.data?.name === 'TextMsg') {
            const payload = message.data.payload as Uint8Array
            const destination = payload[0]
            const [format = '', ...parameters] = readStrings(payload, 1)
            if (destination === 3 && format === '#Game_radio') {
              const senderName = (parameters[0] ?? '').trim()
              const radioText = localizeText(parameters[1] ?? '')
              const senderIndex = this.players.findIndex((player) => player?.name?.trim() === senderName)
              this.addRadioMessage(
                senderIndex,
                radioText,
                frame.time,
                radioText === 'Fire in the hole!',
                senderName
              )
            } else if (destination === 3) {
              // A line the server itself writes in the chat (client_print).
              const text = hasText(format) ? localizeText(format, parameters) : ''
              if (text) {
                this.chatMessages = this.chatMessages.filter((entry) => entry.expiresAt >= frame.time)
                this.chatMessages.push({ senderIndex: 0, senderName: '', text, senderTeam: null, expiresAt: frame.time + 5 })
                if (this.chatMessages.length > 5) this.chatMessages.shift()
              }
            } else if (destination === 4) {
              const text = hasText(format) ? localizeText(format, parameters) : ''
              if (text) this.hudMessages = [{ token: format, text, expiresAt: frame.time + 3 }]
            }
            continue
          }
          if (message.type >= 64 && message.data?.name === 'SayText') {
            const chat = readSayText(message.data.payload)
            if (chat) {
              const sender = this.players[chat.senderIndex]
              const senderName = chat.senderName || sender?.name?.trim() || ''
              const text = formatSayText(chat.format, senderName, chat.message)
              if (!text) continue
              this.chatMessages = this.chatMessages.filter((entry) => entry.expiresAt >= frame.time)
              this.chatMessages.push({
                senderIndex: chat.senderIndex,
                senderName,
                text,
                senderTeam: getTeam(sender?.model),
                expiresAt: frame.time + 5
              })
              if (this.chatMessages.length > 5) this.chatMessages.shift()
            }
            continue
          }
          if (message.type === SVC.TEMPENTITY && [104, 109, 116, 117, 118].includes(message.data.type)) {
            this.decals.push(JSON.parse(JSON.stringify(message.data)))
          }
          if (message.type === SVC.TEMPENTITY && message.data.type === 29) {
            // Times are sent as 8.8 fixed point seconds, positions as 3.13.
            const seconds = (value: unknown) => Math.max(0, Number(value) || 0) / 256
            const text = decodeUtf8Bytes(String(message.data.message ?? ''))
            const effect = Number(message.data.effect) || 0
            const fadeIn = seconds(message.data.fadeInTime)
            const hold = seconds(message.data.holdTime)
            const fadeOut = seconds(message.data.fadeOutTime)
            const channel = Number(message.data.channel) || 0
            const rgb = (color: unknown): [number, number, number] => {
              const [r = 0, g = 0, b = 0] = Array.isArray(color) ? color.map(Number) : []
              return [r, g, b]
            }
            this.hudTexts[channel] = {
              channel,
              text,
              startedAt: frame.time,
              // The scan-out effect fades in one letter at a time.
              expiresAt: frame.time + (effect === 2 ? fadeIn * [...text].length : fadeIn) + hold + fadeOut,
              x: Number(message.data.x) / 8192,
              y: Number(message.data.y) / 8192,
              effect,
              color: rgb(message.data.textColor),
              effectColor: rgb(message.data.effectColor),
              fadeIn,
              hold,
              fadeOut,
              effectTime: seconds(message.data.effectTime)
            }
          }
          // TE_EXPLOSION (3) is additive unless flag 2 (TE_EXPLFLAG_NOADDITIVE); TE_SMOKE (5) is not.
          if (message.type === SVC.TEMPENTITY && (message.data.type === 3 || message.data.type === 5) && message.data.position) {
            const sprite = String(modelResources.find((model: any) => model.index === message.data.modelIndex)?.name ?? '')
            if (sprite) this.effects.push({
              kind: 'sprite',
              time: frame.time,
              position: [...message.data.position],
              sprite: sprite.replace(/\\/g, '/').toLowerCase(),
              scale: Number(message.data.scale) || 1,
              frameRate: Number(message.data.frameRate) || 10,
              additive: message.data.type === 3 && (Number(message.data.flags) & 2) === 0
            })
          }
          if (message.type === SVC.TEMPENTITY && message.data.type === 115 && message.data.position) {
            const named = (index: number): string =>
              String(modelResources.find((model: any) => model.index === index)?.name ?? '').replace(/\\/g, '/').toLowerCase()
            const spray = named(message.data.sprayModelIndex)
            if (spray) this.effects.push({
              kind: 'blood',
              time: frame.time,
              position: [...message.data.position],
              spray,
              drop: named(message.data.dropModelIndex),
              color: Number(message.data.color) || 0,
              amount: Number(message.data.amount) || 1
            })
          }
          if (message.type === SVC.TEMPENTITY && message.data.type === 23 && message.data.position) {
            const sprite = String(modelResources.find((model: any) => model.index === message.data.modelIndex)?.name ?? '')
            if (sprite) this.effects.push({
              kind: 'glow',
              time: frame.time,
              position: [...message.data.position],
              sprite: sprite.replace(/\\/g, '/').toLowerCase(),
              scale: Number(message.data.scale) || 1,
              life: Number(message.data.life) || 0,
              brightness: Math.min(1, (Number(message.data.brightness) || 0) / 255)
            })
          }
          if (message.type === SVC.TEMPENTITY && message.data.type === 123 && message.data.position) {
            const sprite = String(modelResources.find((model: any) => model.index === message.data.modelIndex)?.name ?? '')
            if (sprite) this.effects.push({
              kind: 'field',
              time: frame.time,
              position: [...message.data.position],
              sprite: sprite.replace(/\\/g, '/').toLowerCase(),
              radius: Number(message.data.radius) || 0,
              count: Number(message.data.count) || 1,
              flags: Number(message.data.flags) || 0,
              life: Number(message.data.life) || 0.1
            })
          }
          if (message.type === SVC.TEMPENTITY && message.data.type === 108 && message.data.position) {
            const position = message.data.position as number[]
            if (!this.brokenBrushPositions.some((existing) => Math.hypot(
              existing[0] - position[0],
              existing[1] - position[1],
              existing[2] - position[2]
            ) < 1)) this.brokenBrushPositions.push([...position])
          }
          if (message.type === SVC.EVENT) {
            for (const event of message.data.events) {
              this.noteSmokeGrenade(event, frame.time, eventResources)
              this.handleWeaponEvent(event, frame.time, modelResources, eventResources)
              this.weaponEvents.push({
                ...JSON.parse(JSON.stringify(event)),
                tick: frame.tick,
                ...this.describeShot(event, frame.time, eventResources)
              })
            }
          } else if (message.type === SVC.EVENT_RELIABLE) {
            const event = {
              index: message.data.eventIndex,
              packetIndex: message.data.eventData?.entindex,
              delta: JSON.parse(JSON.stringify(message.data.eventData ?? {})),
              tick: frame.tick
            }
            this.handleWeaponEvent(event, frame.time, modelResources, eventResources)
            this.weaponEvents.push({ ...event, ...this.describeShot(event, frame.time, eventResources) })
          }
          if (message.type === SVC.UPDATEUSERINFO) {
            const fields = decodeUtf8Bytes(message.data.clientUserInfo).split('\\')
            const info: { [key: string]: string } = {}
            for (let index = 1; index + 1 < fields.length; index += 2) {
              info[fields[index]] = fields[index + 1]
            }
            this.players[message.data.clientIndex + 1] = {
              userId: message.data.clientUserId,
              ...info
            }
            continue
          }
          if (message.type !== SVC.PACKETENTITIES && message.type !== SVC.DELTAPACKETENTITIES) {
            continue
          }

          // Some HLTV packets remove and replace a player slot at once. The
          // replacement is sparse, so preserve fields omitted from its delta.
          removeEntitiesWithoutReplacement(
            this.entities,
            message.data.entityStates,
            message.data.removedEntityIndices
          )

          message.data.entityStates.forEach((delta: any, entityIndex: number) => {
            if (!delta) {
              return
            }

            // Corrupt HLTV entity bitstreams can briefly decode a player tens
            // of thousands of units away. Ignore that delta so later sparse
            // updates retain the last trustworthy position and hull state.
            if (
              isPlayerEntityIndex(entityIndex, this.maxPlayers) &&
              !isPlausiblePlayerEntityDelta(this.entities[entityIndex], delta)
            ) return

            const nextEntity = mergeEntityState(
              this.entityBaselines[entityIndex],
              this.entities[entityIndex],
              delta
            )

            if (Number.isFinite(nextEntity.modelindex)) {
              const modelResource = modelResources.find((model: any) => model.index === nextEntity.modelindex)
              if (modelResource) modelResource.used = true
            }

            if (Number.isFinite(nextEntity.modelindex) && Number.isFinite(delta.owner)) {
              const modelName = modelResources.find((model: any) => model.index === nextEntity.modelindex)?.name ?? ''
              if (/^models[\\/]w_(?:hegrenade|flashbang|smokegrenade)\.mdl$/i.test(modelName)) {
                this.addRadioMessage(delta.owner, 'Fire in the hole!', frame.time, true)
              }
            }

            const previousWeaponModel = this.entities[entityIndex]?.weaponmodel
            // A skin hangs on an entity of its own that follows the player.
            const holder = nextEntity.aiment
            if (
              isPlayerEntityIndex(holder, this.maxPlayers) &&
              (this.entities[entityIndex]?.aiment !== holder || this.entities[entityIndex]?.modelindex !== nextEntity.modelindex)
            ) this.weaponSince[holder] = frame.time
            const before = this.entities[entityIndex]
            this.entities[entityIndex] = nextEntity
            if (isPlayerEntityIndex(entityIndex, this.maxPlayers)) {
              // A dead player is not solid. The body starts when a living player
              // dies, so someone who has not spawned yet leaves none, and it
              // stops following a player who is hidden: they left it to watch.
              if (nextEntity.solid !== 0) delete this.corpses[entityIndex]
              else if (
                (Number(nextEntity.effects) & EF_NODRAW) === 0 &&
                (this.corpses[entityIndex] || (before && before.solid !== 0))
              ) this.corpses[entityIndex] = nextEntity
            }
            if (
              Number.isFinite(delta.weaponmodel) &&
              delta.weaponmodel !== previousWeaponModel
            ) {
              this.weaponSince[entityIndex] = frame.time
              this.playerFovs[entityIndex] = DEFAULT_FOV
              delete this.playerZoomResumes[entityIndex]
            }
          })
        }

        break
      }
      case 4: {
        this.cameraFov = normalizeFov(frame.clientData?.fov)
        break
      }
    }
  }

  clone() {
    return new ReplayState(this)
  }
}
