import { PlantingProgress, drawPlantingProgress } from './planting-progress.ts'
import { AudioBufferSource, BufferTarget, CanvasSource, Mp4OutputFormat, Output, canEncodeVideo } from 'mediabunny'
import { ReplaySession } from './replay-session.ts'
import { type ReelRosterPlayer, currentRef, defaultReelPlayer, describePlayer, reelRoster, toHighlightInput } from './replay-events.ts'
import { seatAt, seatChanges, type SeatChange } from './player-seat.ts'
import {
  findHighlightCandidates,
  pickMatchMvp,
  pickPlayerHighlights,
  type HighlightClip,
  type HighlightInput
} from './highlight-picker.ts'
import { ReelAssets, viewModelMap, type GameFileSource } from './assets.ts'
import { englishReelText, type ReelText } from './text.ts'
import { END_CARD_SECONDS, drawEndCard, type EndCard } from './end-card.ts'
import { serverArmor, serverAssists, serverHealth, serverHudOverrides, type ServerHudRow } from './server-hud.ts'
import { mapWadNames, parseMap } from './world.ts'
import { SKY_SIDES, buildSky, skyImagePaths } from './sky.ts'
import { loadKillIcons, type KillIcons } from './kill-icons.ts'
import { collectAudioCues, mixAudioCues, parseSentences } from './reel-audio.ts'
import { AmmoEstimator, WEAPON_AMMO, carriedCount, weaponFromModel } from './ammo-estimate.ts'
import { drawGameHud, ValueClock } from './game-hud.ts'
import { damageAt, damageSides, likeliestAttacker, type DamageHit } from './damage-direction.ts'
import { killIconName, teamOfModel } from './effect-rules.ts'
import { viewPitchFromEntity } from './replay-session.ts'
import { exportAudioCodec } from './export-audio.ts'
import { buildTimeline, countRounds, matchStart, type TimelineData } from './timeline-data.ts'
import { isFirearmEvent } from '../Replay/WeaponPlayback.ts'
import type { ReplayFrameSample } from './replay-session.ts'
import { ReelScene, SCOPE_FOV, viewFov } from './reel-scene.ts'
import { drawChat, drawHud, drawScope, hasCrosshair } from './reel-hud.ts'
import { CrosshairTracker, restingCrosshair, type ScopeArt } from './crosshair.ts'
import { loadScopeArt } from './scope-art.ts'
import { drawAnnouncement, roundMvpLines } from './announcement.ts'
import { consoleText, hudMessageFace, loadHudFonts, type ConsoleText, type HudFonts, type TextFace } from './hud-font.ts'
import { drawHudText, hudScale } from './hud-text.ts'
import { drawNativeRadar, loadNativeRadar, type NativeRadarSprite } from './native-radar.ts'
import { ViewSeat } from './view-seat.ts'
import { drawBlindIndicator } from './blind-indicator.ts'
import { drawAllyTags } from './ally-tags.ts'
import { drawSpectatorHud, type SpectatorHudData, type SpectatorPlayer, type SpectatorRow } from './spectator-hud.ts'

export type ReelCamera = 'first' | 'third' | 'free'

/** Exact HUD values from outside the demo, such as an AMXX sidecar file. */
export type HudOverrides = Partial<{
  health: number
  armor: number
  helmet: boolean
  money: number
  clip: number
  reserve: number
}>

export type ExportedSound = 'aac' | 'opus' | 'silent' | 'failed'

export type HighlightReelOptions = {
  /**
   * Values the HLTV demo does not carry (money, armor, exact ammo) for the
   * followed player at a demo time. Without it money and armor are hidden
   * and ammo is estimated from shots and reloads.
   */
  hudOverrides?: (demoTime: number) => HudOverrides | null
  /**
   * The match server's money and armor log, matched to the demo through the
   * server clock it records. Used when `hudOverrides` is not given.
   */
  serverHud?: ServerHudRow[]
  /** The finished demo file. Leave out when `live` is given. */
  demo?: ArrayBuffer
  /**
   * A session on a demo still being recorded (`ReplaySession.live()`), already
   * fed past its loading part and far enough that the roster has players.
   * Keep appending to it and call `refresh()` after each append that grew.
   */
  live?: ReplaySession
  files: GameFileSource
  /** Output size in pixels. Use 1920x1080 for landscape or 1080x1920 for phone video. */
  width: number
  height: number
  /** Player reference from the demo, such as `steam:7656…`; defaults to the match MVP. */
  player?: string
  /**
   * Chooses who to follow from the demo's roster when `player` is not given,
   * for example the person watching. Returning nothing leaves it to the MVP.
   */
  pickPlayer?: (roster: ReelRosterPlayer[]) => string | null | undefined
  maxClips?: number
  watermark?: string
  /**
   * Third-person to first-person weapon models, for weapons whose `v_` model
   * is not beside the `p_` model (skins and custom weapons). A match sidecar
   * file is the natural source.
   */
  viewModels?: Record<string, string>
  /**
   * Which hand holds the weapon in the first-person picture: the viewer's own
   * `cl_righthand`. Right-handed, the game's default, when left out.
   */
  rightHanded?: boolean
  /** Wording for clip titles and the timeline; English by default. */
  text?: ReelText
  /** A closing card after the highlights: a logo with the player's name. */
  endCard?: EndCard
}

export type ReelClip = HighlightClip & {
  /** Where the clip starts inside the reel, in seconds. */
  reelStart: number
}

/** Seconds of demo replayed before a clip so animation and gait state settle. */
/** Bits per second of an exported video's sound. */
const AUDIO_BITRATE = 160_000
const WARM_UP = 1
/** Sampling step when replaying a round's shots and reloads for the ammo count. */
const AMMO_STEP = 0.05
const WARM_UP_STEP = 1 / 30



/**
 * The graphics card's H.264 encoder when this device offers one for the
 * picture size, else whatever the browser picks.
 */
async function preferredEncoder(width: number, height: number, fps: number, bitrate: number): Promise<'prefer-hardware' | 'no-preference'> {
  if (typeof VideoEncoder === 'undefined') return 'no-preference'
  try {
    const support = await VideoEncoder.isConfigSupported({
      codec: 'avc1.640028',
      width,
      height,
      bitrate,
      framerate: fps,
      hardwareAcceleration: 'prefer-hardware'
    })
    return support.supported ? 'prefer-hardware' : 'no-preference'
  } catch {
    return 'no-preference'
  }
}

/**
 * A player's best plays from one demo, drawn first-person with a HUD into a
 * 2D canvas. The same frames feed live preview and MP4 export, so what the
 * player sees is what they download.
 */
export class HighlightReel {
  readonly canvas: HTMLCanvasElement
  clips: ReelClip[]
  /** The reel's length: the clips, then the end card when there is one. */
  duration: number
  /** Where the clips end and the end card starts, in reel seconds. */
  clipsLength: number
  private endCard: EndCard | null = null
  /** The card as given, kept for a player whose reel has clips after one that had none. */
  private endCardAsked: EndCard | null = null
  /** The reel's last frame, behind the end card. */
  private endBackground: HTMLCanvasElement | null = null
  player: string
  playerName: string
  readonly missingTextures: string[]
  /** The map file path when it could not be loaded, otherwise null. */
  readonly missingMap: string | null
  /** The HUD sprites: kill feed icons, HUD digits and icons, damage arcs. */
  readonly killIcons: KillIcons
  /** The player's own radar; null when the game files have no radar sprite. */
  private readonly radarSprite: NativeRadarSprite | null
  private readonly scopeArt: ScopeArt | null
  /** Every player's crosshair gap, which follows their shots and movement. */
  private readonly crosshairs = new CrosshairTracker()
  /** A recording of CS 1.3 or older, which draws its HUD text in bitmap fonts. */
  private readonly legacyGame: boolean
  private readonly messageFace: TextFace
  /** How the recording's game draws chat and kill feed names; null when its font is missing. */
  private readonly consoleText: ConsoleText | null
  private readonly assets: ReelAssets
  private roundStarts: ReadonlyMap<number, number>
  private roundLabels: ReadonlyMap<number, number>
  private readonly text: ReelText
  private highlightInput: HighlightInput
  private hudOverrides: ((demoTime: number) => HudOverrides | null) | null
  /** What `follow` needs to rebuild the clips and HUD numbers for another player. */
  private assistRows: ServerHudRow[] | null = null
  private assistLookup: ((demoTime: number) => Map<number, number>) | null = null
  private armorLookup: ((demoTime: number) => Map<number, number>) | null = null
  private healthLookup: ((demoTime: number) => Map<number, number>) | null = null
  private refollow: { candidates: ReturnType<typeof findHighlightCandidates>; maxClips: number; serverHud: ServerHudRow[] | null } | null = null
  /** Where the observer's HUD drew each player, in canvas pixels, for `playerAt`. */
  private rows: SpectatorRow[] = []
  private ammo = new AmmoEstimator()
  private damageHits: DamageHit[] = []
  private lastHealth: number | null = null
  private readonly lastShotAt = new Map<number, number>()
  private audioBuffer: Promise<AudioBuffer | null> | null = null
  private readonly session: ReplaySession
  private readonly scene: ReelScene
  private readonly glCanvas: HTMLCanvasElement
  private readonly context: CanvasRenderingContext2D
  /** The followed player's slot at the moment on screen. */
  private followed: number
  private seats: SeatChange[] = []
  private readonly watermark: string
  private currentClip = -1
  private cameraView: ReelCamera = 'first'
  private planting = new PlantingProgress()
  private lastDemoTime = 0

  /** Everyone in the demo this reel could follow instead, for a player list, on their team at the moment on screen. */
  get roster(): ReelRosterPlayer[] {
    return reelRoster(this.session.matchEvents, this.lastDemoTime)
  }

  /** The followed player's slot at a demo time: it changes when they reconnect or a stand-in takes over. */
  private slotAt(demoTime: number): number {
    return seatAt(this.seats, demoTime) ?? this.followed
  }

  /** Moves to the slot the followed player holds at a demo time. */
  private takeSeat(demoTime: number): void {
    const slot = this.slotAt(demoTime)
    if (slot === this.followed) return
    this.followed = slot
    this.lastHealth = null
    this.bindServerHud()
  }

  /** Points the server's money and armor at the followed player's slot. */
  private bindServerHud(): void {
    if (!this.refollow) return
    this.hudOverrides = this.refollow.serverHud
      ? serverHudOverrides(this.refollow.serverHud, this.session.matchEvents.clock ?? [], this.followed)
      : null
  }

  private constructor(init: {
    session: ReplaySession
    scene: ReelScene
    glCanvas: HTMLCanvasElement
    canvas: HTMLCanvasElement
    clips: ReelClip[]
    player: string
    playerName: string
    followed: number
    missingTextures: string[]
    missingMap: string | null
    killIcons: KillIcons
    hudFonts: HudFonts
    radarSprite: NativeRadarSprite | null
    scopeArt?: ScopeArt | null
    assets: ReelAssets
    roundStarts: ReadonlyMap<number, number>
    roundLabels: ReadonlyMap<number, number>
    text: ReelText
    highlightInput: HighlightInput
    hudOverrides: ((demoTime: number) => HudOverrides | null) | null
    watermark: string
  }) {
    this.session = init.session
    this.scene = init.scene
    this.glCanvas = init.glCanvas
    this.canvas = init.canvas
    this.context = init.canvas.getContext('2d') as CanvasRenderingContext2D
    this.clips = init.clips
    this.clipsLength = init.clips.reduce((sum, clip) => sum + clip.endTime - clip.startTime, 0)
    this.duration = this.clipsLength
    this.player = init.player
    this.playerName = init.playerName
    this.followed = init.followed
    this.seats = seatChanges(init.session.matchEvents, init.player)
    this.missingTextures = init.missingTextures
    this.missingMap = init.missingMap
    this.killIcons = init.killIcons
    this.radarSprite = init.radarSprite
    this.scopeArt = init.scopeArt ?? null
    this.legacyGame = init.session.netProtocol > 0 && init.session.netProtocol < 47
    this.messageFace = hudMessageFace(init.hudFonts, this.legacyGame)
    this.consoleText = consoleText(init.hudFonts, this.legacyGame, 640)
    this.assets = init.assets
    this.roundStarts = init.roundStarts
    this.roundLabels = init.roundLabels
    this.text = init.text
    this.highlightInput = init.highlightInput
    this.hudOverrides = init.hudOverrides
    this.watermark = init.watermark
  }

  static async create(options: HighlightReelOptions): Promise<HighlightReel> {
    const session = options.live ?? ReplaySession.fromBuffer(options.demo as ArrayBuffer)
    const highlightInput = toHighlightInput(session.matchEvents, session.length)
    const candidates = findHighlightCandidates(highlightInput)
    const roundStarts = new Map(highlightInput.rounds.map((round) => [round.round, round.startTime]))
    const roundLabels = new Map(countRounds(highlightInput).map((round) => [round.round, round.label]))
    // A match without kills still plays: it follows a human where it can tell
    // one from a bot, and has no highlights, so pages start in the whole match.
    const roster = reelRoster(session.matchEvents)
    const player =
      (options.player ? currentRef(session.matchEvents, options.player) : undefined) ??
      options.pickPlayer?.(roster) ??
      pickMatchMvp(candidates) ??
      defaultReelPlayer(roster)
    if (!player) throw new Error('The demo has no players to follow.')
    let reelStart = 0
    // A match still being played has no highlights yet: they are picked from the whole match.
    const clips = (options.live ? [] : pickPlayerHighlights(candidates, player, options.maxClips ?? 3)).map((clip) => {
      const placed = { ...clip, reelStart }
      reelStart += clip.endTime - clip.startTime
      return placed
    })
    const { name, slot } = describePlayer(session.matchEvents, player)
    if (slot === null) throw new Error('The player is missing from the demo roster.')

    const assets = new ReelAssets(options.files)
    // Without the map the reel still plays: players, weapons and HUD over an
    // empty background, with `missingMap` set so a page can say why.
    const mapPath = `maps/${session.mapName}.bsp`
    const bspBuffer = await assets.file(mapPath)
    const bsp = bspBuffer ? parseMap(session.mapName, bspBuffer) : null
    const wads = bsp
      ? (await Promise.all(mapWadNames(bsp).map((wad) => assets.file(wad)))).filter(
          (wad): wad is ArrayBuffer => wad !== null
        )
      : []

    const glCanvas = document.createElement('canvas')
    glCanvas.width = options.width
    glCanvas.height = options.height
    const canvas = document.createElement('canvas')
    canvas.width = options.width
    canvas.height = options.height
    const scene = new ReelScene(glCanvas, options.width, options.height, assets, viewModelMap(options.viewModels), session.modelNames)
    scene.legacySequences = session.netProtocol > 0 && session.netProtocol < 47
    scene.rightHanded = options.rightHanded ?? true
    const missingTextures = bsp ? scene.setMap(bsp, wads) : []
    // CS falls back to the desert sky when a map names none.
    const skyName = String((bsp?.entities[0] as any)?.skyname ?? '').trim() || 'desert'
    const skyPaths = skyImagePaths(skyName)
    const skyImages = Object.fromEntries(
      await Promise.all(SKY_SIDES.map(async (side) => [side, await assets.file(skyPaths[side])] as const))
    )
    scene.setSky(buildSky(skyImages))
    if (!bsp) console.warn('[reel] map not found:', mapPath)

    const reel = new HighlightReel({
      session,
      scene,
      glCanvas,
      canvas,
      clips,
      player,
      playerName: name,
      followed: slot,
      missingTextures,
      missingMap: bsp ? null : mapPath,
      killIcons: await loadKillIcons((path) => assets.file(path), Object.keys(WEAPON_AMMO)),
      hudFonts: await loadHudFonts((path) => assets.file(path)),
      radarSprite: await loadNativeRadar((path) => assets.file(path)),
      scopeArt: await loadScopeArt((path) => assets.file(path), session.netProtocol > 0 && session.netProtocol < 47),
      roundStarts,
      roundLabels,
      text: options.text ?? englishReelText,
      highlightInput,
      hudOverrides:
        options.hudOverrides ??
        (options.serverHud ? serverHudOverrides(options.serverHud, session.matchEvents.clock ?? [], slot) : null),
      assets,
      watermark: options.watermark ?? '1.6 Competitive'
    })
    // A page's own HUD numbers are bound to one player, so they do not follow a switch.
    if (!options.hudOverrides) {
      reel.refollow = { candidates, maxClips: options.maxClips ?? 3, serverHud: options.serverHud ?? null }
    }
    if (options.endCard) reel.setEndCard(options.endCard)
    return reel
  }

  /**
   * The reel's sound as one stereo buffer, built once: gunshots from weapon
   * events, the server's sounds (footsteps, hits, bomb), reloads and radio,
   * as heard by the followed player. Null when no sound could be made.
   */
  private sentencesFile: Promise<ReadonlyMap<string, string>> | null = null

  private sentences(): Promise<ReadonlyMap<string, string>> {
    this.sentencesFile ??= this.assets
      .file('sound/sentences.txt')
      .then((file) => parseSentences(file ? new TextDecoder().decode(file) : ''))
    return this.sentencesFile
  }

  /**
   * The game sound for any stretch of the match as heard by the followed
   * player, for playing from a spot outside the highlights. Sound that
   * started up to a second earlier rings in, and nothing fades at the end, so
   * consecutive stretches join up.
   */
  async audioRange(start: number, end: number): Promise<AudioBuffer | null> {
    const sentences = await this.sentences()
    // The extra second past the end keeps the clip fade out of the buffer.
    const span = { reelStart: 0, startTime: start, endTime: end + 1 }
    const resume = this.lastDemoTime
    const collecting = collectAudioCues(this.session, [span], this.listeners(), sentences, this.scene.animations)
    // Collecting moved the session; put it back where drawing left it, before anything is awaited.
    this.session.seek(resume)
    const cues = await collecting
    if (!cues.length) return null
    return mixAudioCues(cues, [span], end - start, (path) => this.assets.file(path)).catch((error) => this.audioFailed(error))
  }

  /**
   * Whether frames carry the clip's title card and the corner text (player,
   * clip and watermark). A page can turn them off for a clean picture; the
   * next frame drawn, and any video exported, follows it.
   */
  labels = true

  /**
   * Where the camera sits: `first` in the followed player's eyes, `third`
   * behind them, `free` wherever the page moves it with `moveFreeCamera`.
   */
  get camera(): ReelCamera {
    return this.cameraView
  }

  set camera(camera: ReelCamera) {
    this.cameraView = camera
    this.scene.cameraMode = camera
  }

  /**
   * Whether the observer's HUD is drawn, in any camera: the score and round
   * clock, a radar and both teams. Off, the first- and third-person cameras
   * show the followed player's own HUD and the free camera shows none.
   */
  spectator = false

  /**
   * Whether `follow` can switch players without building a new reel. False
   * when the page supplied its own HUD numbers for one player.
   */
  get canFollow(): boolean {
    return this.refollow !== null
  }

  /**
   * Follows another player from now on: the camera and HUD move to them and
   * the highlights become theirs. The camera kind stays; a free camera jumps
   * to behind the player and stays free. A ReelPlayer or timeline made for
   * the old player must be made again, since the clips changed.
   */
  follow(player: string): void {
    if (!this.refollow) throw new Error('This reel cannot switch players.')
    player = currentRef(this.session.matchEvents, player)
    const { name, slot } = describePlayer(this.session.matchEvents, player)
    if (slot === null) throw new Error('The player is missing from the demo roster.')
    let reelStart = 0
    this.clips = pickPlayerHighlights(this.refollow.candidates, player, this.refollow.maxClips).map((clip) => {
      const placed = { ...clip, reelStart }
      reelStart += clip.endTime - clip.startTime
      return placed
    })
    this.clipsLength = reelStart
    this.player = player
    this.playerName = name
    this.seats = seatChanges(this.session.matchEvents, player)
    this.followed = seatAt(this.seats, this.lastDemoTime) ?? slot
    this.bindServerHud()
    this.ammo = new AmmoEstimator()
    this.damageHits = []
    this.lastHealth = null
    this.lastShotAt.clear()
    this.audioBuffer = null
    this.endBackground = null
    // Another clip key, so the next frame replays the round for the new player.
    this.currentClip = Number.NaN
    this.pictureSeat = this.newSeat()
    this.setEndCard(this.endCardAsked)
    this.scene.placeFreeBehindFollowed()
  }

  /** True while the demo is still being recorded and more of it can arrive. */
  get live(): boolean {
    return !this.session.complete
  }

  /**
   * Takes in what a live demo's session has received since the reel was made
   * or last refreshed: new rounds, players and events, and the money and
   * armor rows when given. A timeline made earlier must be made again.
   */
  refresh(serverHud?: ServerHudRow[] | null): void {
    this.highlightInput = toHighlightInput(this.session.matchEvents, this.session.length)
    this.roundStarts = new Map(this.highlightInput.rounds.map((round) => [round.round, round.startTime]))
    this.roundLabels = new Map(countRounds(this.highlightInput).map((round) => [round.round, round.label]))
    // Someone who was recognised meanwhile goes by another reference now.
    this.player = currentRef(this.session.matchEvents, this.player)
    this.seats = seatChanges(this.session.matchEvents, this.player)
    if (!this.refollow) return
    if (serverHud !== undefined) this.refollow.serverHud = serverHud
    this.bindServerHud()
  }

  /** Recorded stats of every player at a demo time; unknown values stay absent. */
  private serverStatsAt(demoTime: number): { assists: Map<number, number> | null; armor: Map<number, number> | null; health: Map<number, number> | null } {
    const rows = this.refollow?.serverHud ?? null
    if (rows !== this.assistRows) {
      this.assistRows = rows
      this.assistLookup = rows ? serverAssists(rows, this.session.matchEvents.clock ?? []) : null
      this.armorLookup = rows ? serverArmor(rows, this.session.matchEvents.clock ?? []) : null
      this.healthLookup = rows ? serverHealth(rows, this.session.matchEvents.clock ?? []) : null
    }
    return { assists: this.assistLookup?.(demoTime) ?? null, armor: this.armorLookup?.(demoTime) ?? null, health: this.healthLookup?.(demoTime) ?? null }
  }

  /**
   * The player whose row on the observer's HUD is at a canvas pixel of the
   * frame last drawn, as a reference for `follow`; null elsewhere.
   */
  playerAt(x: number, y: number): string | null {
    const row = this.rows.find((entry) => x >= entry.x && x < entry.x + entry.width && y >= entry.y && y < entry.y + entry.height)
    return row?.ref ?? null
  }

  /**
   * Moves the free camera: `forward`, `right` and `up` in game units along
   * where it looks, `yaw` (right is positive) and `pitch` (down is positive)
   * in degrees. Draw a frame afterwards to see it while paused.
   */
  moveFreeCamera(move: { forward?: number; right?: number; up?: number; yaw?: number; pitch?: number }): void {
    this.scene.moveFree(move)
  }

  /**
   * Whether the followed player's teammates show through walls, with an
   * outline and their weapon, name and health above the head, as in the game.
   */
  get allies(): boolean {
    return this.scene.allies
  }

  set allies(shown: boolean) {
    this.scene.allies = shown
  }

  /**
   * Which hand holds the weapon in the first-person picture, as the game's
   * `cl_righthand` sets it; the next frame drawn follows it.
   */
  get rightHanded(): boolean {
    return this.scene.rightHanded
  }

  set rightHanded(right: boolean) {
    this.scene.rightHanded = right
  }

  /** Sets or replaces the closing card, such as once a community logo has loaded; null removes it. */
  setEndCard(card: EndCard | null): void {
    this.endCardAsked = card
    this.endCard = card && this.clips.length ? card : null
    this.duration = this.clipsLength + (this.endCard ? Math.max(2.5, this.endCard.seconds ?? END_CARD_SECONDS) : 0)
  }

  /** The demo's length in seconds. */
  get matchLength(): number {
    return this.session.length
  }

  audio(): Promise<AudioBuffer | null> {
    if (!this.audioBuffer) {
      this.audioBuffer = (async () => {
        const sentences = await this.sentences()
        const collecting = collectAudioCues(this.session, this.clips, this.listeners(), sentences, this.scene.animations)
        // Collecting moved the session; the next draw seeks again.
        this.currentClip = -1
        const cues = await collecting
        if (!cues.length) return null
        return mixAudioCues(cues, this.clips, this.duration, (path) => this.assets.file(path))
      })().catch((error) => {
        // Not kept: the next play or export tries again.
        this.audioBuffer = null
        return this.audioFailed(error)
      })
    }
    return this.audioBuffer
  }

  /** Bumped whenever the sound could not be mixed, so an export can tell that from a silent stretch. */
  private audioFailures = 0

  private async audioFailed(error: unknown): Promise<null> {
    console.warn('[reel] audio failed', error)
    this.audioFailures++
    await this.assets.retryMissing('sound/')
    return null
  }

  /**
   * The sound of the last exported video: its codec, `silent` when nothing is
   * heard in that stretch, or `failed` when the sound could not be made and
   * the video went out without it. Null before the first export.
   */
  exportedSound: ExportedSound | null = null

  private track(sample: ReplayFrameSample): void {
    this.scene.addShots(sample)
    this.crosshairs.track(sample, (player) => /jump|leap/i.test(this.scene.sequenceLabel(player.entityIndex, Number(player.entity.gaitsequence))))
    for (const shooter of sample.shooters) this.lastShotAt.set(shooter, sample.time)
    const me = sample.players.find((player) => player.entityIndex === this.followed)
    this.planting.update(sample.time, me?.entityIndex ?? null, me?.alive ?? false,
      me ? this.scene.sequenceLabel(this.followed, Number(me.entity.sequence)) : '', sample.hud.bombPlanted)
    if (!me) return
    // The server's log when it has health (CS 1.3 recordings carry none).
    const health = this.hudOverrides?.(sample.time)?.health ?? sample.hud.health[this.followed] ?? null
    if (health !== null && this.lastHealth !== null && health < this.lastHealth) this.recordHit(sample, me)
    this.lastHealth = health
    const shots = sample.shots.filter((shot) => shot.entityIndex === this.followed && isFirearmEvent(shot.weapon)).length
    const label = this.scene.sequenceLabel(this.followed, Number(me.entity.sequence))
    this.ammo.update(weaponFromModel(me.weaponModel), shots, /reload/i.test(label))
  }

  /** A health drop: point the damage arcs at the enemy most likely to have caused it. */
  private recordHit(sample: ReplayFrameSample, me: ReplayFrameSample['players'][number]): void {
    const team = teamOfModel(me.model)
    const candidates = sample.players
      .filter((player) => player.alive && player.entityIndex !== this.followed && (!team || teamOfModel(player.model) !== team))
      .map((player) => {
        const [x, y, z] = player.transform.origin
        const pitch = (viewPitchFromEntity(player.transform.angles[0]) * Math.PI) / 180
        const yaw = (player.transform.angles[1] * Math.PI) / 180
        return {
          origin: player.transform.origin as [number, number, number],
          eye: [x, y, z + 17] as [number, number, number],
          forward: [Math.cos(pitch) * Math.cos(yaw), Math.cos(pitch) * Math.sin(yaw), -Math.sin(pitch)] as [number, number, number],
          sinceShot: sample.time - (this.lastShotAt.get(player.entityIndex) ?? -Infinity)
        }
      })
    const origin = me.transform.origin as [number, number, number]
    const attacker = likeliestAttacker([origin[0], origin[1], origin[2] + 10], candidates)
    this.damageHits.push({ time: sample.time, sides: damageSides(origin, me.transform.angles[1], attacker?.origin ?? null) })
    if (this.damageHits.length > 32) this.damageHits.shift()
  }

  /** The clip and demo time shown at `reelTime` seconds into the reel. */
  locate(reelTime: number): { index: number; demoTime: number } {
    if (!this.clips.length) return { index: -1, demoTime: reelTime }
    let index = this.clips.findIndex(
      (clip) => reelTime < clip.reelStart + clip.endTime - clip.startTime
    )
    if (index < 0) index = this.clips.length - 1
    const clip = this.clips[index]
    const offset = Math.min(Math.max(reelTime - clip.reelStart, 0), clip.endTime - clip.startTime)
    return { index, demoTime: clip.startTime + offset }
  }

  /** Draws the reel at `reelTime`. Calls must move forward except to restart a clip. */
  async drawAt(reelTime: number): Promise<void> {
    if (!this.clips.length) return this.drawDemoTime(reelTime)
    if (this.endCard && reelTime >= this.clipsLength) {
      if (!this.endBackground) {
        const last = this.clips[this.clips.length - 1]
        await this.render(last.endTime, this.clips.length - 1, last.startTime, last.round)
        const copy = document.createElement('canvas')
        copy.width = this.canvas.width
        copy.height = this.canvas.height
        copy.getContext('2d')!.drawImage(this.canvas, 0, 0)
        this.endBackground = copy
      }
      const { width, height } = this.canvas
      drawEndCard(this.context, width, height, this.endCard, reelTime - this.clipsLength, this.endBackground)
      return
    }
    const { index, demoTime } = this.locate(reelTime)
    await this.render(demoTime, index, this.clips[index].startTime, this.clips[index].round)
  }

  /** The round a demo time falls in, or the last one before it. */
  private roundAt(demoTime: number): HighlightInput['rounds'][number] | undefined {
    const rounds = this.highlightInput.rounds
    return rounds.find((round) => demoTime >= round.startTime && demoTime <= round.endTime) ??
      [...rounds].reverse().find((round) => round.startTime <= demoTime)
  }

  /**
   * Draws the followed player's view at any demo time, as when someone clicks
   * the match timeline outside the highlights. Inside a highlight it draws
   * that clip with its labels. Calls should move forward; a jump back or into
   * another round replays from the round start.
   */
  async drawDemoTime(demoTime: number): Promise<void> {
    const clipIndex = this.clips.findIndex((clip) => demoTime >= clip.startTime && demoTime <= clip.endTime)
    if (clipIndex >= 0) return this.render(demoTime, clipIndex, this.clips[clipIndex].startTime, this.clips[clipIndex].round)
    const round = this.roundAt(demoTime)
    // Free views use negative keys, one per round, so they never collide with clips.
    await this.render(demoTime, -2 - (round?.round ?? 0), demoTime, round?.round ?? 0)
  }

  /** Match timeline data for the followed player: rounds, kills, deaths, bomb events and the reel's clips. */
  timeline(): TimelineData {
    return buildTimeline({
      input: this.highlightInput,
      objectives: this.session.matchEvents.events.flatMap((event) =>
        event.type === 'objective' ? [{ time: event.time, round: event.round, objective: event.objective }] : []
      ),
      length: this.session.length,
      player: this.player,
      nameOf: (ref) => describePlayer(this.session.matchEvents, ref).name,
      text: this.text,
      highlights: this.clips.map((clip, index) => ({
        index: index + 1,
        start: clip.startTime,
        end: clip.endTime,
        title: this.text.clipTitle(clip.tags.map((tag) => this.text.tag(tag)), this.roundLabels.get(clip.round) ?? clip.round)
      }))
    })
  }

  private async render(demoTime: number, key: number, segmentStart: number, roundNumber: number): Promise<void> {
    const index = key
    this.takeSeat(demoTime)
    const clip = key >= 0 ? this.clips[key] : null
    if (key !== this.currentClip || demoTime < this.lastDemoTime) {
      const warmStart = Math.max(0, Math.min(segmentStart, demoTime) - WARM_UP)
      // Ammo is estimated from the start of the round, so play the shots and
      // reloads before the clip through the estimator first.
      const roundStart = Math.min(this.roundStarts.get(roundNumber) ?? warmStart, warmStart)
      this.planting = new PlantingProgress()
      this.ammo = new AmmoEstimator()
      this.damageHits = []
      this.lastHealth = null
      this.lastShotAt.clear()
      this.scene.clearHoles()
      this.session.seek(roundStart)
      await this.scene.prepare(this.session.sample(roundStart), this.followed)
      for (let time = roundStart; time < warmStart; time += AMMO_STEP) this.track(this.session.sample(time))
      this.scene.placeHoles()
      for (let time = warmStart; time < demoTime; time += WARM_UP_STEP) {
        const sample = this.session.sample(time)
        this.track(sample)
        await this.scene.prepare(sample, this.followed)
        this.scene.render(sample, this.followed, WARM_UP_STEP)
      }
      this.currentClip = index
      this.lastDemoTime = demoTime
    }
    const sample = this.session.sample(demoTime)
    this.track(sample)
    // Whose eyes the frame is seen through: the followed player, or someone
    // else while they are dead or not in the match yet.
    const eyes = this.pictureSeat.at(sample.players, this.followed, demoTime)
    const standIn = eyes !== this.followed
    await this.scene.prepare(sample, eyes)
    this.scene.render(sample, eyes, Math.max(demoTime - this.lastDemoTime, 0))
    this.lastDemoTime = demoTime
    this.lastDrawn = { sample, eyes }

    const { width, height } = this.canvas
    this.context.drawImage(this.glCanvas, 0, 0, width, height)
    const me = sample.players.find((player) => player.entityIndex === eyes)
    const weapon = me?.alive ? weaponFromModel(me.weaponModel) : null
    // The server's numbers and the ammo count are the followed player's own.
    const exact = standIn ? null : this.hudOverrides?.(demoTime) ?? null
    const estimated = standIn ? null : this.ammo.get(weapon)
    const firstPerson = this.cameraView === 'first'
    // The player's own HUD: never with the observer's, and not in a free camera.
    const ownHud = !this.spectator && this.cameraView !== 'free'
    // Through a sniper scope the picture is the lens; those rifles have no crosshair at all.
    const scoped = firstPerson && viewFov(me) <= SCOPE_FOV
    if (scoped) drawScope(this.context, width, height, this.scopeArt, weapon)
    this.rows = this.spectator
      ? drawSpectatorHud(this.context, width, height, this.spectatorData(sample, demoTime, roundNumber, eyes), this.killIcons, this.scene.radar())
      : []
    const hudHealth = exact?.health ?? (me ? (me.alive ? sample.hud.health[eyes] ?? 100 : 0) : null)
    const hudAmmo = estimated
      ? { clip: exact?.clip ?? estimated.clip, reserve: exact?.reserve ?? estimated.reserve }
      : standIn ? null : carriedCount(weapon)
    // The numbers light up when they change, so remember when each last did.
    const flashes = this.hudFlashes
    const since = {
      health: flashes.health.since(hudHealth, demoTime, eyes),
      armor: flashes.armor.since(exact?.armor ?? null, demoTime, eyes),
      ammo: flashes.ammo.since(hudAmmo ? hudAmmo.clip : null, demoTime, `${eyes}:${weapon}`),
      money: flashes.money.since(exact?.money ?? null, demoTime, eyes)
    }
    if (ownHud) drawGameHud(this.context, width, height, this.killIcons, {
      health: hudHealth,
      armor: exact?.armor ?? null,
      helmet: exact?.helmet ?? false,
      money: exact?.money ?? null,
      ammo: hudAmmo,
      since,
      moneyDelta: flashes.money.delta,
      weapon,
      roundTimeLeft: sample.hud.roundTimeLeft,
      bombPlanted: sample.hud.bombPlanted,
      damage: me?.alive && !standIn ? damageAt(this.damageHits, demoTime) : [0, 0, 0, 0],
      time: demoTime
    })
    // The player's radar, top left: teammates only, turned with the view.
    const myTeam = me ? teamOfModel(me.model) : null
    if (ownHud && this.radarSprite && me?.alive && myTeam) {
      const place = (transform: { origin: number[] }) => ({ x: transform.origin[0], y: transform.origin[1], z: transform.origin[2] })
      const bomb = sample.objects.find((object) => /\/w_(?:backpack|c4)\.mdl$/.test(object.model))
      drawNativeRadar(this.context, hudScale(height), this.radarSprite, {
        viewer: place(me.transform),
        viewYaw: me.transform.angles[1],
        viewerTeam: myTeam,
        teammates: sample.players
          .filter((player) => player.entityIndex !== eyes && teamOfModel(player.model) === myTeam)
          .map((player) => ({ ...place(player.transform), alive: player.alive, carriesBomb: /p_c4\.mdl$/.test(player.weaponModel ?? '') })),
        bomb: bomb ? { ...place(bomb.transform), planted: /w_c4\.mdl$/.test(bomb.model) } : null,
        time: demoTime
      })
    }
    if (ownHud && firstPerson && me?.alive && !standIn)
      drawPlantingProgress(this.context, width, height, this.planting.at(demoTime))
    // A flashbang shows as an indicator of how long the blindness lasts, not
    // as a white screen, so the viewer still sees the play.
    const blindness = ownHud && firstPerson && me?.alive ? this.scene.blindness(demoTime) : null
    drawAllyTags(this.context, width, height, this.scene.allyTags(sample, eyes, width, height), this.killIcons)
    if (blindness) drawBlindIndicator(this.context, width, height, blindness, this.scene.whiteout(demoTime))
    // The server's messages, drawn as the game draws them; the round's MVP in the page's language.
    const mvp = sample.roundMvp
    for (const text of sample.hudTexts)
      drawHudText(this.context, width, height, this.messageFace, text, demoTime, mvp && text.channel === mvp.channel ? (this.text.roundMvp?.(mvp) ?? roundMvpLines(mvp)) : undefined)
    const announcement = sample.announcement
    if (announcement) {
      const words = this.text.announcement?.(announcement.token) ?? announcement.text
      drawAnnouncement(this.context, width, height, words, announcement.expiresAt - demoTime, this.legacyGame ? this.consoleText : null)
    }
    drawHud(this.context, width, height, sample, {
      clip,
      roundLabel: this.roundLabels.get(roundNumber) ?? roundNumber,
      playerName: standIn && me?.name ? me.name : this.playerName,
      index: index + 1,
      total: this.clips.length
    }, this.watermark, this.killIcons, this.labels && !this.spectator, firstPerson && !scoped && hasCrosshair(weapon), this.consoleText,
      this.crosshairs.look(eyes) ?? restingCrosshair(weapon))
    if (ownHud && this.consoleText) drawChat(this.context, height, sample.chatMessages, this.consoleText)
  }

  private lastDrawn: { sample: ReplayFrameSample; eyes: number } | null = null
  private readonly hudFlashes = { health: new ValueClock(), armor: new ValueClock(), ammo: new ValueClock(), money: new ValueClock() }

  /**
   * The moment on screen through the player's eyes, without any HUD: a picture
   * of the match for a card or a list. It is the same whichever camera is in
   * use, which stays as it is. Null before the first frame and while that
   * player is dead, when there is only the floor to see.
   */
  picture(width: number, height: number): HTMLCanvasElement | null {
    const last = this.lastDrawn
    if (!last?.sample.players.some((player) => player.entityIndex === last.eyes && player.alive)) return null
    const copy = document.createElement('canvas')
    copy.width = width
    copy.height = height
    this.scene.renderEyes(last.sample, last.eyes)
    // Fills the picture and cuts the sides or the top off when the shapes differ.
    const scale = Math.max(width / this.glCanvas.width, height / this.glCanvas.height)
    const [across, down] = [this.glCanvas.width * scale, this.glCanvas.height * scale]
    copy.getContext('2d')!.drawImage(this.glCanvas, (width - across) / 2, (height - down) / 2, across, down)
    return copy
  }

  private pictureSeat = this.newSeat()

  private newSeat(): ViewSeat {
    return new ViewSeat((time) => reelRoster(this.session.matchEvents, time).find((entry) => entry.ref === this.player)?.team ?? null)
  }

  /** Whose ears the sound is heard through: the same player the picture shows. */
  private listeners(): (time: number, sample: ReplayFrameSample) => number {
    const seat = this.newSeat()
    return (time, sample) => seat.at(sample.players, this.slotAt(time), time)
  }

  /** Everyone's state for the observer's HUD at a demo time. */
  private spectatorData(sample: ReplayFrameSample, demoTime: number, roundNumber: number, eyes: number): SpectatorHudData {
    // Who holds each slot comes from the match record, so players who are dead
    // or out of the frame at this moment are listed too.
    const seen = new Map<number, { name: string; team: 'ct' | 'terrorist'; ref: string | null }>()
    for (const event of this.session.matchEvents.events) {
      if (event.time > demoTime) break
      if (event.type !== 'player-update') continue
      if (event.team && event.name) seen.set(event.slot, { name: event.name, team: event.team, ref: event.player })
      else seen.delete(event.slot)
    }
    for (const player of sample.players) {
      const team = teamOfModel(player.model)
      if (team && player.name) {
        seen.set(player.entityIndex, { name: player.name, team, ref: seen.get(player.entityIndex)?.ref ?? null })
      }
    }
    const inFrame = new Map(sample.players.map((player) => [player.entityIndex, player]))
    const counted = this.highlightInput.rounds
    const started = matchStart(this.highlightInput, demoTime)
    const kills = new Map<number, number>()
    const deaths = new Map<number, number>()
    for (const event of this.session.matchEvents.events) {
      if (event.type !== 'kill' || event.time > demoTime || event.time < started) continue
      // Warm-up kills are not part of the match.
      if (!counted.some((round) => event.time >= round.startTime && event.time <= round.endTime)) continue
      deaths.set(event.victimSlot, (deaths.get(event.victimSlot) ?? 0) + 1)
      if (!event.suicide && !event.world && !event.teamKill) {
        kills.set(event.killerSlot, (kills.get(event.killerSlot) ?? 0) + 1)
      }
    }
    const { assists, armor, health: loggedHealth } = this.serverStatsAt(demoTime)
    const players: SpectatorPlayer[] = [...seen]
      .sort(([left], [right]) => left - right)
      .map(([index, known]) => {
        const player = inFrame.get(index)
        const held = player?.alive ? weaponFromModel(player.weaponModel) : null
        const health = loggedHealth?.get(index) ?? sample.hud.health[index]
        return {
          ref: known.ref,
          name: known.name,
          team: known.team,
          alive: Boolean(player?.alive),
          health: health === undefined ? null : health,
          armor: armor?.get(index) ?? null,
          kills: kills.get(index) ?? 0,
          deaths: deaths.get(index) ?? 0,
          assists: assists ? (assists.get(index) ?? 0) : null,
          icon: held ? killIconName(held) : null,
          followed: index === eyes,
          position: player
            ? { x: player.transform.origin[0], y: player.transform.origin[1], yaw: player.transform.angles[1] }
            : null
        }
      })
    const label = this.roundLabels.get(roundNumber)
    return {
      time: demoTime,
      players,
      score: { ...sample.hud.scores },
      round: label ?? null,
      timeLeft: sample.hud.roundTimeLeft,
      bombPlanted: sample.hud.bombPlanted,
      roundText: label === undefined ? '' : this.text.roundPrefix(label).replace(/[\s·:.-]+$/, ''),
      showFollowed: this.cameraView !== 'free'
    }
  }

  /**
   * Renders every frame at a fixed rate and encodes H.264 into an MP4 with
   * WebCodecs. Frames are drawn as fast as the machine allows, never dropped.
   */
  async exportMp4(
    fps = 60,
    onProgress?: (fraction: number) => void,
    signal?: AbortSignal,
    /** A stretch of the match in demo seconds to export instead of the highlights. */
    section?: { start: number; end: number }
  ): Promise<Blob> {
    const range = section
      ? { start: Math.max(0, section.start), end: Math.min(this.session.length, section.end) }
      : null
    if (range && range.end - range.start < 0.1) throw new Error('The marked section is too short to export.')
    // A section closes with the same end card as the highlights, over its last frame.
    const sectionCard = range ? this.endCardAsked : null
    const sectionLength = range ? range.end - range.start : 0
    const cardLength = sectionCard ? Math.max(2.5, sectionCard.seconds ?? END_CARD_SECONDS) : 0
    const duration = range ? sectionLength + cardLength : this.duration
    if (duration <= 0) throw new Error('There are no highlights to export.')
    const { width, height } = this.canvas
    let sectionEnd: HTMLCanvasElement | null = null
    const drawFrame = async (time: number): Promise<void> => {
      if (!range) return this.drawAt(time)
      if (!sectionCard || time < sectionLength) return this.drawDemoTime(range.start + time)
      if (!sectionEnd) {
        await this.drawDemoTime(range.end)
        sectionEnd = document.createElement('canvas')
        sectionEnd.width = width
        sectionEnd.height = height
        sectionEnd.getContext('2d')!.drawImage(this.canvas, 0, 0)
      }
      drawEndCard(this.context, width, height, sectionCard, time - sectionLength, sectionEnd)
    }
    if (!(await canEncodeVideo('avc', { width, height }))) {
      throw new Error('This browser cannot encode H.264 video with WebCodecs.')
    }
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() })
    // About 0.12 bits per pixel per frame: 6.6 Mbit/s at 720p60, 15 Mbit/s at
    // 1080p60. Social sites re-encode uploads, so more only makes files bigger.
    const bitrate = Math.round(this.canvas.width * this.canvas.height * fps * 0.12)
    const hardwareAcceleration = await preferredEncoder(width, height, fps, bitrate)
    const video = new CanvasSource(this.canvas, { codec: 'avc', bitrate, keyFrameInterval: 2, hardwareAcceleration })
    output.addVideoTrack(video, { frameRate: fps })

    const failures = this.audioFailures
    const sound = range ? await this.audioRange(range.start, range.end) : await this.audio()
    const audioCodec = sound ? await exportAudioCodec(sound.sampleRate, AUDIO_BITRATE) : null
    if (sound && !audioCodec) console.warn('[reel] this browser cannot encode AAC or Opus; exporting without sound')
    this.exportedSound = audioCodec ?? (sound || this.audioFailures > failures ? 'failed' : 'silent')
    const audioTrack = audioCodec ? new AudioBufferSource({ codec: audioCodec, bitrate: AUDIO_BITRATE }) : null
    if (audioTrack) output.addAudioTrack(audioTrack)
    await output.start()
    if (audioTrack && sound) {
      await audioTrack.add(sound)
      audioTrack.close()
    }

    const frames = Math.ceil(duration * fps)
    this.currentClip = -1
    for (let frame = 0; frame < frames; frame++) {
      if (signal?.aborted) {
        await output.cancel()
        throw new DOMException('Export cancelled', 'AbortError')
      }
      await drawFrame(frame / fps)
      await video.add(frame / fps, 1 / fps)
      onProgress?.((frame + 1) / frames)
    }
    await output.finalize()
    const buffer = (output.target as BufferTarget).buffer
    if (!buffer) throw new Error('The video encoder produced no data.')
    return new Blob([buffer], { type: 'video/mp4' })
  }

  dispose(): void {
    this.scene.dispose()
  }
}
