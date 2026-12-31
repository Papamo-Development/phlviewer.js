import type { ModelAnimations } from './reel-audio.ts'
import { RELOAD_SEQUENCES, isBodyReload } from './reload-sounds.ts'
import { knifeAttackSequence, type KnifeAttack } from './knife-attacks.ts'
import * as THREE from 'three'
import { BulletHoles } from './bullet-holes.ts'
import { raisedAt } from './held-weapon.ts'
import type { Bsp } from '../Bsp.ts'
import type { StudioModel } from '../Parsers/StudioModel.ts'
import { buildWorld, WORLD_BRIGHTNESS } from './world.ts'
import { buildLightPoint, type LightPoint } from './light-point.ts'
import { MuzzleFlashes, sequenceMuzzleFlash } from './muzzle-flash.ts'
import { WorldEffects } from './world-effects.ts'
import { isFirearmEvent } from '../Replay/WeaponPlayback.ts'
import { StudioObject } from './studio-object.ts'
import { AllyXray, type XrayAlly } from './ally-xray.ts'
import { buildRadar, type Radar } from './radar.ts'
import type { AllyTag } from './ally-tags.ts'
import { weaponFromModel } from './ammo-estimate.ts'
import { killIconName, teamOfModel } from './effect-rules.ts'
import { ReelAssets, viewModelCandidates } from './assets.ts'
import { advancePlayerPose, createGaitState, modelSequenceIndex, type GaitState } from './player-animation.ts'
import {
  eyeHeight,
  viewPitchFromEntity,
  type ReplayFrameSample,
  type ReplayPlayerFrame
} from './replay-session.ts'

/**
 * GoldSrc draws a 90 degree horizontal field of view at 4:3. Keeping that
 * vertical angle for every output shape shows more to the sides in 16:9 and
 * keeps a 9:16 phone video from zooming in.
 */
export const VERTICAL_FOV = (2 * Math.atan(Math.tan(Math.PI / 4) * 0.75) * 180) / Math.PI

/** The vertical angle for one of the game's fields of view, which are measured across a 4:3 picture. */
const verticalFov = (fov: number): number =>
  fov === 90 ? VERTICAL_FOV : (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * 0.75) * 180) / Math.PI

/** At this field of view or less the player looks through a sniper scope and the game hides the gun. */
export const SCOPE_FOV = 40

/** The field of view a first-person picture of `player` is drawn with: narrower while they zoom. */
export const viewFov = (player: { alive: boolean; fov: number } | undefined): number =>
  player?.alive && player.fov > 0 && player.fov < 90 ? player.fov : 90

/** Brightness of models, which carry no lightmap of their own. */
const MODEL_LIGHT = 0.85
/**
 * The darkest and brightest a view model gets from the light under the eye.
 * GoldSrc keeps some light on a model in full shadow, so it never goes black.
 */
const VIEW_LIGHT_MIN = 0.3
const VIEW_LIGHT_MAX = 1

// entity_state_t.effects bit for entities the client must not draw.
const EF_NODRAW = 128

type Attached = { path: string; studio: StudioObject; model: StudioModel }

type PlayerVisual = {
  path: string
  model: StudioModel
  studio: StudioObject
  gait: GaitState
  weapon: Attached | null
}

type ViewModelState = Attached & {
  sequence: number
  startedAt: number
  shotVariant: number
  knife: boolean
}

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180

export type CameraMode = 'first' | 'third' | 'free'
/** Units above the soles left out of the see-through outline: models stand slightly in the floor. */
const XRAY_FLOOR_CLEARANCE = 6
const THIRD_PERSON_DISTANCE = 120

/** A player's feet and height in world units: the origin is the middle of the hull. */
const standing = (player: ReplayPlayerFrame): { feet: number; height: number } => {
  const ducked = Number(player.entity.usehull) === 1
  return { feet: player.transform.origin[2] - (ducked ? 18 : 36), height: ducked ? 36 : 72 }
}

const findSequence = (model: StudioModel, patterns: RegExp[]): number => {
  for (const pattern of patterns) {
    const index = model.sequences.findIndex((sequence) => pattern.test(sequence.label))
    if (index >= 0) return index
  }
  return 0
}

// View model animation names differ between stock weapons (draw, shoot1),
// grenades (deploy, throw) and custom models, so each action tries several.
const DRAW_SEQUENCES = [/^draw/i, /^deploy/i, /^select/i]
const IDLE_SEQUENCES = [/^idle1?$/i, /^idle/i]
const shotSequences = (variant: number): RegExp[] => [
  new RegExp(`^shoot${variant}$`, 'i'),
  /^shoot/i,
  /^fire/i,
  /^throw/i,
  /^attack/i,
  // The bomb: its keypad is what the hands do while the body "shoots" it.
  /^pressbutton/i
]
const THROW_SEQUENCE = /^throw/i
const PIN_SEQUENCE = /^pullpin/i
/** The body's sequence when a grenade leaves the hand. */
const BODY_THROWING = /(?:^|_)shoot_grenade$/i
/** How long the game keeps an empty hand on screen after a throw before the next weapon. */
const THROW_SECONDS = 0.5
const ARM_SEQUENCE = /^pressbutton/i
const SET_DOWN_SEQUENCES = [/^drop/i]
/** The body's sequence while the bomb is being armed. */
const BODY_ARMING = /(?:^|_)shoot_c4$/i
/** Seconds of keypad before the hands set the bomb down (the game's C4_DROP). */
const ARM_SECONDS = 2.25

/**
 * Draws a replay sample from a followed player's eyes: the lightmapped world,
 * every other player with their weapon, and the followed player's view model
 * on top. It owns no timing; callers sample the replay and pass the result.
 */
export class ReelScene {
  readonly renderer: THREE.WebGLRenderer
  private readonly assets: ReelAssets
  private readonly world = new THREE.Scene()
  private readonly camera: THREE.PerspectiveCamera
  private readonly skyScene = new THREE.Scene()
  private readonly skyCamera: THREE.PerspectiveCamera
  private readonly viewScene = new THREE.Scene()
  private readonly viewCamera: THREE.PerspectiveCamera
  private readonly players = new Map<number, PlayerVisual>()
  /** Thrown grenades, dropped weapons and the bomb, by entity index. */
  private readonly objects = new Map<number, { path: string; studio: StudioObject }>()
  private readonly pendingObjects = new Set<string>()
  private effects: WorldEffects | null = null
  /** The map's geometry alone, for line-of-sight tests. */
  private mapGroup: THREE.Object3D | null = null
  private holes: BulletHoles | null = null
  private readonly raycaster = new THREE.Raycaster()
  private readonly pending = new Set<string>()
  private viewModel: ViewModelState | null = null
  private lightPoint: LightPoint | null = null
  private readonly xray = new AllyXray()
  private mode: CameraMode = 'first'
  private readonly free = { position: new THREE.Vector3(), yaw: 0, pitch: 0 }
  private freePlaced = false
  private freeJump = false
  private rendered = false
  private radarMap: Radar | null | undefined
  /** Whether teammates show through walls with an outline and a label. */
  allies = true
  private lastShot = -Infinity
  private lastFollowedSequence: number | null = null
  private readonly flashes: MuzzleFlashes
  private readonly viewModelMap: ReadonlyMap<string, string>
  private readonly precachedModels: readonly string[]
  /** Resolved first-person model per weapon model; null when none exists. */
  private readonly viewModelPaths = new Map<string, Promise<string | null>>()
  private readonly resolvedViewModels = new Map<string, string | null>()
  /** One instance per first-person model, so switching weapons back is immediate. */
  private readonly viewAttachments = new Map<string, Promise<Attached | null>>()
  private readonly readyViewAttachments = new Map<string, Attached>()

  constructor(
    canvas: HTMLCanvasElement | OffscreenCanvas,
    width: number,
    height: number,
    assets: ReelAssets,
    viewModels: ReadonlyMap<string, string> = new Map(),
    precachedModels: readonly string[] = []
  ) {
    this.assets = assets
    this.viewModelMap = viewModels
    this.precachedModels = precachedModels
    this.flashes = new MuzzleFlashes((path) => assets.file(path))
    // The stencil buffer is for the teammate outline (ally-xray.ts).
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, stencil: true })
    this.renderer.setPixelRatio(1)
    this.renderer.setSize(width, height, false)
    this.renderer.autoClear = false
    this.renderer.setClearColor(0x000000)

    this.camera = new THREE.PerspectiveCamera(VERTICAL_FOV, width / height, 4, 8192)
    this.camera.up.set(0, 0, 1)
    // The view model sits at the eye looking down +x, as GoldSrc places it.
    this.viewCamera = new THREE.PerspectiveCamera(VERTICAL_FOV, width / height, 1, 256)
    this.skyCamera = new THREE.PerspectiveCamera(VERTICAL_FOV, width / height, 0.1, 100)
    this.viewCamera.up.set(0, 0, 1)
    this.viewCamera.lookAt(1, 0, 0)
    this.projectViewModel()
  }

  resize(width: number, height: number): void {
    this.renderer.setSize(width, height, false)
    this.camera.aspect = this.viewCamera.aspect = this.skyCamera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.skyCamera.updateProjectionMatrix()
    this.projectViewModel()
  }

  /**
   * Which hand holds the weapon in the first-person picture. The game's view
   * models are built left-handed, and the game mirrors them for a right-handed
   * player (`cl_righthand 1`, its default); so does this.
   */
  get rightHanded(): boolean {
    return this.viewRightHanded
  }

  set rightHanded(right: boolean) {
    this.viewRightHanded = right
    this.projectViewModel()
  }

  private viewRightHanded = true

  /** The view model's projection, flipped left to right for a right-handed player. */
  private projectViewModel(): void {
    this.viewCamera.updateProjectionMatrix()
    if (this.viewRightHanded) {
      this.viewCamera.projectionMatrix.elements[0] *= -1
      this.viewCamera.projectionMatrixInverse.copy(this.viewCamera.projectionMatrix).invert()
    }
  }

  /** True for a demo recorded before CS 1.6, whose player sequences are numbered without the shield ones. */
  legacySequences = false
  private readonly sequenceLabels = new WeakMap<StudioModel, string[]>()

  /** The model's own index of the sequence the demo names for a player. */
  private bodySequence(model: StudioModel, sequence: number): number {
    if (!this.legacySequences) return sequence
    let labels = this.sequenceLabels.get(model)
    if (!labels) {
      labels = model.sequences.map((entry) => entry.label)
      this.sequenceLabels.set(model, labels)
    }
    return modelSequenceIndex(sequence, labels, true)
  }

  /** The label of a player's model sequence, or '' before the model has loaded. */
  sequenceLabel(entityIndex: number, sequence: number): string {
    const model = this.players.get(entityIndex)?.model
    return model?.sequences[this.bodySequence(model, sequence)]?.label ?? ''
  }

  private readonly modelSequences = new Map<string, Promise<StudioModel['sequences'] | null>>()

  private sequencesOf(path: string): Promise<StudioModel['sequences'] | null> {
    let pending = this.modelSequences.get(path)
    if (!pending) {
      pending = this.assets.instance(path).then((instance) => instance?.model.sequences ?? null)
      this.modelSequences.set(path, pending)
    }
    return pending
  }

  /** Model animations for the reload sounds: the same ones the picture shows. */
  readonly animations: ModelAnimations = {
    body: async (modelPath) => {
      const sequences = await this.sequencesOf(modelPath)
      if (!sequences) return null
      const labels = sequences.map((entry) => entry.label)
      return (sequence) => labels[modelSequenceIndex(sequence, labels, this.legacySequences)]
    },
    view: async (weaponModel) => {
      const path = await this.resolveViewModel(weaponModel)
      return path ? this.sequencesOf(path) : null
    }
  }

  /** Sets the sky box drawn behind the world, from `buildSky`. */
  setSky(sky: THREE.Group | null): void {
    this.skyScene.clear()
    if (sky) this.skyScene.add(sky)
  }

  /** Builds the map; returns texture names no WAD provided. */
  setMap(bsp: Bsp, wads: ArrayBuffer[]): string[] {
    const { group, missingTextures } = buildWorld(bsp, wads)
    this.lightPoint = buildLightPoint(bsp)
    this.world.add(group)
    this.mapGroup = group
    this.holes?.dispose()
    this.holes = new BulletHoles(this.world, group, (path) => this.assets.file(path))
    return missingTextures
  }

  /** Notes a sample's shots for the bullet holes they leave. */
  addShots(sample: ReplayFrameSample): void {
    this.holes?.add(sample)
  }

  /** Forgets every bullet hole: another round, or a jump in time that notes them again. */
  clearHoles(): void {
    this.holes?.clear()
  }

  /** Makes the holes of all the shots noted, at once. */
  placeHoles(): void {
    this.holes?.update(true)
  }

  /** Loads every model the sample needs. Draw calls before it finish skip what is missing. */
  async prepare(sample: ReplayFrameSample, followed: number): Promise<void> {
    const loads: Promise<unknown>[] = []
    for (const player of sample.players) {
      if (player.modelPath) loads.push(this.ensurePlayer(player))
      if (player.weaponModel) loads.push(this.assets.model(player.weaponModel))
      if (player.entityIndex === followed && player.weaponModel) {
        loads.push(
          this.resolveViewModel(player.weaponModel).then((path) => (path ? this.viewAttachment(path) : null))
        )
      }
    }
    for (const object of sample.objects) loads.push(this.ensureObject(object.entityIndex, object.model))
    loads.push(this.flashes.ready())
    loads.push(this.worldEffects().prepare(sample.effects))
    await Promise.all(loads)
  }

  /** Finds the first-person model for a weapon model, trying each candidate in order. */
  resolveViewModel(weaponModel: string): Promise<string | null> {
    const key = weaponModel.toLowerCase()
    let pending = this.viewModelPaths.get(key)
    if (!pending) {
      pending = (async () => {
        const candidates = viewModelCandidates(key, this.viewModelMap, this.precachedModels)
        for (const candidate of candidates) {
          if (await this.assets.model(candidate)) {
            this.resolvedViewModels.set(key, candidate)
            return candidate
          }
        }
        console.warn('[reel] no first-person model for', key, 'tried', candidates)
        this.resolvedViewModels.set(key, null)
        return null
      })()
      this.viewModelPaths.set(key, pending)
    }
    return pending
  }

  private async ensureObject(entityIndex: number, path: string): Promise<void> {
    const key = `${entityIndex}:${path}`
    if (this.objects.get(entityIndex)?.path === path || this.pendingObjects.has(key)) return
    this.pendingObjects.add(key)
    try {
      const instance = await this.assets.instance(path)
      if (!instance) return
      const existing = this.objects.get(entityIndex)
      existing?.studio.group.removeFromParent()
      existing?.studio.dispose()
      const studio = new StudioObject(instance.model, instance.textures)
      studio.setLight(MODEL_LIGHT)
      // World models hold one pose; grenades spin through their angles, not frames.
      instance.model.updateVerticesAtFrame(0, 0)
      studio.commit()
      studio.group.visible = false
      this.world.add(studio.group)
      this.objects.set(entityIndex, { path, studio })
    } finally {
      this.pendingObjects.delete(key)
    }
  }

  private drawObjects(sample: ReplayFrameSample): void {
    const seen = new Set<number>()
    for (const object of sample.objects) {
      const visual = this.objects.get(object.entityIndex)
      if (!visual || visual.path !== object.model) continue
      seen.add(object.entityIndex)
      const [x, y, z] = object.transform.origin
      const [pitch, yaw, roll] = object.transform.angles
      visual.studio.group.position.set(x, y, z)
      // GoldSrc turns studio models by yaw, then pitch, then roll.
      visual.studio.group.rotation.set(toRadians(roll), toRadians(pitch), toRadians(yaw), 'ZYX')
      visual.studio.group.visible = true
    }
    for (const [index, visual] of this.objects) if (!seen.has(index)) visual.studio.group.visible = false
  }

  private async ensurePlayer(player: ReplayPlayerFrame): Promise<void> {
    const path = player.modelPath
    if (!path) return
    const key = `${player.entityIndex}:${path}`
    const existing = this.players.get(player.entityIndex)
    if ((existing && existing.path === path) || this.pending.has(key)) return
    this.pending.add(key)
    try {
      const instance = await this.assets.instance(path)
      if (!instance) return
      existing?.studio.group.removeFromParent()
      existing?.weapon?.studio.group.removeFromParent()
      const studio = new StudioObject(instance.model, instance.textures)
      studio.setLight(MODEL_LIGHT)
      this.world.add(studio.group)
      this.players.set(player.entityIndex, {
        path,
        model: instance.model,
        studio,
        gait: createGaitState(player.transform.origin, player.transform.angles[1]),
        weapon: null
      })
    } finally {
      this.pending.delete(key)
    }
  }

  private viewAttachment(path: string): Promise<Attached | null> {
    let pending = this.viewAttachments.get(path)
    if (!pending) {
      pending = this.attach(path).then((attached) => {
        if (attached) this.readyViewAttachments.set(path, attached)
        return attached
      })
      this.viewAttachments.set(path, pending)
    }
    return pending
  }

  private async attach(path: string): Promise<Attached | null> {
    const instance = await this.assets.instance(path)
    if (!instance) return null
    const studio = new StudioObject(instance.model, instance.textures)
    return { path, studio, model: instance.model }
  }

  private updateWeapon(visual: PlayerVisual, player: ReplayPlayerFrame): void {
    const path = player.weaponModel?.toLowerCase() ?? null
    if (visual.weapon?.path !== path) {
      visual.weapon?.studio.group.removeFromParent()
      visual.weapon = null
      if (path) {
        void this.attach(path).then((attached) => {
          if (!attached || visual.weapon) return
          attached.studio.setLight(MODEL_LIGHT)
          visual.weapon = attached
          this.world.add(attached.studio.group)
        })
      }
    }
  }

  private drawPlayers(sample: ReplayFrameSample, followed: number, dt: number): void {
    const seen = new Set<number>()
    const firing = new Set(
      sample.shots.filter((shot) => isFirearmEvent(shot.weapon)).map((shot) => shot.entityIndex)
    )
    for (const player of sample.players) {
      const visual = this.players.get(player.entityIndex)
      if (!visual) continue
      seen.add(player.entityIndex)
      // The watched player's own body is only out of sight from their own eyes.
      const hidden =
        (this.mode === 'first' && player.entityIndex === followed) ||
        (Number(player.entity.effects) & EF_NODRAW) !== 0
      visual.studio.group.visible = !hidden
      this.updateWeapon(visual, player)
      if (visual.weapon) visual.weapon.studio.group.visible = !hidden && player.alive
      if (hidden) continue

      const bodySequence = this.bodySequence(visual.model, Number(player.entity.sequence))
      const sequence = visual.model.sequences[bodySequence]
      const gaitIndex = Number(player.entity.gaitsequence)
      const gait = visual.model.sequences[gaitIndex]
      const pose = advancePlayerPose(
        visual.gait,
        player.entity,
        player.transform.origin,
        player.transform.angles[1],
        player.transform.angles[0],
        dt,
        sequence?.frameCount ?? 1,
        gait
          ? { frameCount: gait.frameCount, fps: gait.fps, linearMovementX: gait.linearMovement[0] }
          : undefined
      )
      visual.model.updateVerticesAtFrame(sequence ? bodySequence : pose.sequence, pose.frame, pose.gaitSequence, pose.gaitFrame, pose.blend)
      visual.studio.commit()
      const [x, y, z] = player.transform.origin
      visual.studio.group.position.set(x, y, z)
      visual.studio.group.rotation.set(0, 0, toRadians(pose.bodyYaw))
      if (visual.weapon) {
        visual.weapon.model.updateVerticesMerged(visual.model)
        visual.weapon.studio.commit()
        visual.weapon.studio.group.position.copy(visual.studio.group.position)
        visual.weapon.studio.group.rotation.copy(visual.studio.group.rotation)
      }
      if (firing.has(player.entityIndex) && player.alive) {
        // The player model's shoot sequence names the flash; the weapon
        // model's first attachment is its muzzle.
        const event = sequenceMuzzleFlash(sequence) ?? { attachment: 0, options: '30' }
        const holder = visual.weapon ?? null
        const local = holder
          ? holder.model.getAttachmentPosition(0)
          : visual.model.getAttachmentPosition(event.attachment)
        if (local) {
          const group = holder?.studio.group ?? visual.studio.group
          group.updateMatrixWorld()
          const position = group.localToWorld(new THREE.Vector3(local[0], local[1], local[2]))
          this.flashes.add(this.world, position, event.options, sample.time)
        }
      }
    }
    for (const [index, visual] of this.players) {
      if (seen.has(index)) continue
      visual.studio.group.visible = false
      if (visual.weapon) visual.weapon.studio.group.visible = false
    }
  }

  private updateViewModel(
    player: ReplayPlayerFrame | undefined,
    time: number,
    dt: number,
    shot: boolean,
    reload: boolean,
    knifeAttack: KnifeAttack | undefined,
    bodyLabel: string,
    comingThrow: number | null
  ): void {
    const weapon = player?.alive ? player.weaponModel?.toLowerCase() : undefined
    if (weapon && !this.resolvedViewModels.has(weapon)) void this.resolveViewModel(weapon)
    let path = weapon ? (this.resolvedViewModels.get(weapon) ?? null) : null
    // The recording hands over the next weapon the moment a grenade leaves the
    // hand, but the game still shows the arm finish its throw.
    if (player?.alive && this.viewModel && this.viewModel.path !== path) {
      const thrown = this.viewModel.model.sequences[this.viewModel.sequence]
      const elapsed = time - this.viewModel.startedAt
      if (thrown && THROW_SEQUENCE.test(thrown.label) && elapsed >= 0 && elapsed < Math.min(THROW_SECONDS, thrown.frameCount / Math.max(thrown.fps, 1)))
        path = this.viewModel.path
    }
    // Some plugins clear a live player's weapon model while a custom weapon is
    // in use; keep showing the last view model rather than empty hands.
    if (!weapon && player?.alive && this.viewModel) path = this.viewModel.path
    if (this.viewModel?.path !== path) {
      const ready = path ? this.readyViewAttachments.get(path) : undefined
      // Keep the previous weapon on screen until the next one has loaded.
      if (path && !ready) {
        void this.viewAttachment(path)
        if (!this.viewModel) return
      } else {
        this.viewModel?.studio.group.removeFromParent()
        this.viewModel = null
        if (!ready) return
        this.viewModel = {
          ...ready,
          sequence: findSequence(ready.model, DRAW_SEQUENCES),
          startedAt: raisedAt(player?.weaponSince ?? null, time, dt),
          shotVariant: 0,
          knife: weaponFromModel(weapon) === 'knife'
        }
        this.viewScene.add(ready.studio.group)
      }
    }
    const view = this.viewModel
    if (!view) return
    // Lit by the floor under the eye, like the world around it: dark in shadow.
    const eye = this.camera.position
    const under = this.lightPoint?.(eye.x, eye.y, eye.z) ?? null
    view.studio.setLight(
      under === null
        ? MODEL_LIGHT
        : Math.min(VIEW_LIGHT_MAX, Math.max(VIEW_LIGHT_MIN, under * WORLD_BRIGHTNESS))
    )
    const model = view.model
    // Time went backwards (a seek, or a clip replayed from its start): the
    // running animation started in the future, and a negative frame would
    // pose the model from garbage. Settle into idle from here instead.
    if (time < view.startedAt) {
      view.sequence = findSequence(model, IDLE_SEQUENCES)
      view.startedAt = time
    }
    let flash: ReturnType<typeof sequenceMuzzleFlash> = null
    // HLTV records no first-person animations: a reload starts when the
    // player's body starts its reload animation, as the game shows it.
    if (reload && !shot) {
      const index = findSequence(model, RELOAD_SEQUENCES)
      if (RELOAD_SEQUENCES.some((pattern) => pattern.test(model.sequences[index]?.label ?? ''))) {
        view.sequence = index
        view.startedAt = time
      }
    }
    const knife = view.knife
    if (knife && knifeAttack) {
      view.shotVariant = (view.shotVariant % 2) + 1
      const index = knifeAttackSequence(model.sequences.map((sequence) => sequence.label), knifeAttack.action, view.shotVariant)
      if (index !== null) {
        view.sequence = index
        view.startedAt = knifeAttack.time
      }
    }
    if (shot && !knife) {
      view.shotVariant = (view.shotVariant % 2) + 1
      view.sequence = findSequence(model, shotSequences(view.shotVariant))
      view.startedAt = time
      flash = sequenceMuzzleFlash(model.sequences[view.sequence])
    }
    // The pin comes out before the throw, and only the throw is recorded: when
    // one is coming, pull the pin so that it is out just as the arm swings.
    if (comingThrow !== null && !shot) {
      const pin = model.sequences.findIndex((sequence) => PIN_SEQUENCE.test(sequence.label))
      const current = model.sequences[view.sequence]?.label ?? ''
      if (pin >= 0 && !PIN_SEQUENCE.test(current) && !THROW_SEQUENCE.test(current)) {
        const start = comingThrow - model.sequences[pin].frameCount / Math.max(model.sequences[pin].fps, 1)
        if (time >= start) {
          view.sequence = pin
          view.startedAt = start
        }
      }
    }
    // Arming the bomb: the keypad while the body arms it, then the hands set it
    // down. Letting go early returns to idle.
    if (ARM_SEQUENCE.test(model.sequences[view.sequence]?.label ?? '')) {
      if (!BODY_ARMING.test(bodyLabel) && time - view.startedAt < ARM_SECONDS) {
        view.sequence = findSequence(model, IDLE_SEQUENCES)
        view.startedAt = time
      } else if (time - view.startedAt >= ARM_SECONDS) {
        view.sequence = findSequence(model, SET_DOWN_SEQUENCES)
        view.startedAt += ARM_SECONDS
      }
    }
    let description = model.sequences[view.sequence]
    let elapsed = time - view.startedAt
    const length = description ? description.frameCount / Math.max(description.fps, 1) : 0
    // Single-shot animations fall back to idle once they have played; a pulled
    // pin stays out until the throw.
    if (description && !(description.flags & 1) && elapsed >= length && !(PIN_SEQUENCE.test(description.label) && elapsed < length + 1)) {
      view.sequence = findSequence(model, IDLE_SEQUENCES)
      view.startedAt = view.startedAt + length
      description = model.sequences[view.sequence]
      elapsed = time - view.startedAt
    }
    const frames = Math.max((description?.frameCount ?? 1) - 1, 0)
    const frame = description ? Math.max(0, elapsed) * description.fps : 0
    model.updateVerticesAtFrame(
      view.sequence,
      description && description.flags & 1 ? frame % Math.max(frames, 1) : Math.min(frame, frames)
    )
    view.studio.commit()
    if (flash) {
      const local = model.getAttachmentPosition(flash.attachment)
      if (local) {
        view.studio.group.updateMatrixWorld()
        const position = view.studio.group.localToWorld(new THREE.Vector3(local[0], local[1], local[2]))
        this.flashes.add(this.viewScene, position, flash.options, time)
      }
    }
  }

  /** How white a flashbang has turned the followed player's screen at `time`: 0 to 1. */
  whiteout(time: number): number {
    return this.effects?.whiteout(time) ?? 0
  }

  /** How long the followed player stays blinded after `time`, if they are. */
  blindness(time: number): { remaining: number; total: number } | null {
    return this.effects?.blindness(time) ?? null
  }

  private worldEffects(): WorldEffects {
    this.effects ??= new WorldEffects((path) => this.assets.file(path))
    return this.effects
  }

  /** Distance and facing from the camera to `point`, or null when a wall is in the way. */
  private view(point: THREE.Vector3): { distance: number; facing: number } | null {
    const eye = this.camera.position
    const toward = point.clone().sub(eye)
    const distance = toward.length()
    if (distance < 1) return { distance: 0, facing: 1 }
    toward.divideScalar(distance)
    if (this.mapGroup) {
      this.raycaster.set(eye, toward)
      this.raycaster.far = distance
      // The grenade rests on the floor: only a hit well short of it blocks the view.
      if (this.raycaster.intersectObject(this.mapGroup, true).some((hit) => hit.distance < distance - 12)) return null
    }
    const forward = new THREE.Vector3()
    this.camera.getWorldDirection(forward)
    return { distance, facing: forward.dot(toward) }
  }

  /** Draws the sample as seen by entity `followed`. `dt` is the time since the last draw. */
  render(sample: ReplayFrameSample, followed: number, dt: number): void {
    const player = sample.players.find((candidate) => candidate.entityIndex === followed)
    if (player) {
      const [x, y, z] = player.transform.origin
      const eye = new THREE.Vector3(x, y, z + eyeHeight(player.entity))
      const pitch = toRadians(viewPitchFromEntity(player.transform.angles[0]))
      const yaw = toRadians(player.transform.angles[1])
      const forward = new THREE.Vector3(
        Math.cos(pitch) * Math.cos(yaw),
        Math.cos(pitch) * Math.sin(yaw),
        -Math.sin(pitch)
      )
      if (this.cameraMode === 'third') {
        // Behind and a little above the player, pulled in when a wall is in the way.
        const back = forward.clone().multiplyScalar(-THIRD_PERSON_DISTANCE).add(new THREE.Vector3(0, 0, 14))
        const reach = back.length()
        const direction = back.clone().normalize()
        let distance = reach
        if (this.mapGroup) {
          this.raycaster.set(eye, direction)
          this.raycaster.far = reach + 8
          const hit = this.raycaster.intersectObject(this.mapGroup, true)[0]
          if (hit) distance = Math.max(12, Math.min(reach, hit.distance - 8))
          this.raycaster.far = Infinity
        }
        this.camera.position.copy(eye).addScaledVector(direction, distance)
        this.camera.lookAt(eye.clone().addScaledVector(forward, 96))
      } else if (this.cameraMode === 'first' || !this.freePlaced || this.freeJump) {
        this.camera.position.copy(eye)
        this.camera.lookAt(eye.clone().add(forward))
        if (this.cameraMode === 'free') {
          // A free camera starts where the watched player stands; after a
          // switch of player it starts behind them, looking the same way.
          this.free.position.copy(eye)
          if (this.freeJump) this.free.position.addScaledVector(forward, -THIRD_PERSON_DISTANCE).add(new THREE.Vector3(0, 0, 14))
          this.free.yaw = player.transform.angles[1]
          this.free.pitch = viewPitchFromEntity(player.transform.angles[0])
          this.freePlaced = true
          this.freeJump = false
        }
      }
    }
    if (this.cameraMode === 'free' && this.freePlaced) {
      const pitch = toRadians(this.free.pitch)
      const yaw = toRadians(this.free.yaw)
      this.camera.position.copy(this.free.position)
      this.camera.lookAt(
        this.free.position.clone().add(
          new THREE.Vector3(Math.cos(pitch) * Math.cos(yaw), Math.cos(pitch) * Math.sin(yaw), -Math.sin(pitch))
        )
      )
    }

    // Firearms send weapon events; grenades and many custom weapons do not, but
    // the player's third-person animation still switches to a shoot sequence.
    const sequence = player ? Number(player.entity.sequence) : null
    const label = sequence !== null ? this.sequenceLabel(followed, sequence) : ''
    const startedSequence = sequence !== null && sequence !== this.lastFollowedSequence
    const startedShootAnimation = startedSequence && /(^|_)shoot/i.test(label)
    // Crouching mid-reload switches between body reload sequences: only the first starts one.
    const previous =
      this.lastFollowedSequence !== null ? this.sequenceLabel(followed, this.lastFollowedSequence) : ''
    const startedReload = startedSequence && isBodyReload(label) && !isBodyReload(previous)
    this.lastFollowedSequence = sequence
    // A seek back in time starts the shot timer over.
    if (sample.time < this.lastShot) this.lastShot = -Infinity
    const shot =
      (sample.shooters.includes(followed) || startedShootAnimation) &&
      sample.time - this.lastShot > 0.05
    if (shot) this.lastShot = sample.time
    this.flashes.update(sample.time)
    this.drawPlayers(sample, followed, dt)
    this.drawObjects(sample)
    this.worldEffects().add(this.world, sample.effects, player?.alive ? (point) => this.view(point) : null, sample.time)
    this.worldEffects().update(sample.time)
    const knifeAttack = sample.knifeAttacks?.filter((attack) => attack.entityIndex === followed).pop()
    const comingThrow = sample.comingBodies?.find(
      (body) => body.entityIndex === followed && BODY_THROWING.test(this.sequenceLabel(followed, body.sequence))
    )
    this.updateViewModel(player, sample.time, dt, shot, startedReload, knifeAttack, label, comingThrow?.time ?? null)

    // A scope or a rifle's zoom narrows the view through the player's eyes only.
    const fov = this.cameraMode === 'first' ? viewFov(player) : 90
    const vertical = verticalFov(fov)
    if (this.camera.fov !== vertical) {
      this.camera.fov = this.skyCamera.fov = vertical
      this.camera.updateProjectionMatrix()
      this.skyCamera.updateProjectionMatrix()
    }

    this.holes?.update()
    this.renderer.clear()
    if (this.skyScene.children.length) {
      // The sky is infinitely far away: same rotation as the view, no position.
      this.camera.updateMatrixWorld()
      this.skyCamera.quaternion.copy(this.camera.quaternion)
      this.renderer.render(this.skyScene, this.skyCamera)
      this.renderer.clearDepth()
    }
    this.renderer.render(this.world, this.camera)
    this.rendered = true
    if (this.allies) {
      const size = this.renderer.getSize(new THREE.Vector2())
      this.xray.render(this.renderer, this.camera, this.xrayAllies(sample, followed), size.x, size.y)
    }
    this.renderer.clearDepth()
    // The gun in hand belongs to the player's own eyes only.
    if (this.cameraMode === 'first' && fov > SCOPE_FOV) this.renderer.render(this.viewScene, this.viewCamera)
  }

  /**
   * Draws the moment last rendered once more through the eyes of `followed`,
   * whatever the camera is; the next `render` is as it would have been. Nothing of the
   * moment is played twice: no new flash, sound mark or blood, and no time passes.
   */
  renderEyes(sample: ReplayFrameSample, followed: number): void {
    const { mode, allies } = this
    this.mode = 'first'
    this.allies = false
    try {
      this.render({ ...sample, shots: [], shooters: [], effects: [] }, followed, 0)
    } finally {
      this.mode = mode
      this.allies = allies
    }
  }

  /** Where the camera sits: the player's eyes, behind the player, or flying free. */
  get cameraMode(): CameraMode {
    return this.mode
  }

  set cameraMode(mode: CameraMode) {
    if (mode === 'free' && this.mode !== 'free' && this.rendered) {
      // Carry on from the picture on screen.
      const direction = this.camera.getWorldDirection(new THREE.Vector3())
      this.free.position.copy(this.camera.position)
      this.free.yaw = (Math.atan2(direction.y, direction.x) * 180) / Math.PI
      this.free.pitch = (-Math.asin(Math.min(1, Math.max(-1, direction.z))) * 180) / Math.PI
      this.freePlaced = true
    }
    this.mode = mode
  }

  /**
   * Moves the free camera: `forward`, `right` and `up` in game units along
   * where it looks, `yaw` and `pitch` in degrees (pitch down is positive).
   */
  moveFree(move: { forward?: number; right?: number; up?: number; yaw?: number; pitch?: number }): void {
    this.free.yaw -= move.yaw ?? 0
    this.free.pitch = Math.min(89, Math.max(-89, this.free.pitch + (move.pitch ?? 0)))
    const pitch = toRadians(this.free.pitch)
    const yaw = toRadians(this.free.yaw)
    const forward = new THREE.Vector3(Math.cos(pitch) * Math.cos(yaw), Math.cos(pitch) * Math.sin(yaw), -Math.sin(pitch))
    const right = new THREE.Vector3(Math.sin(yaw), -Math.cos(yaw), 0)
    this.free.position
      .addScaledVector(forward, move.forward ?? 0)
      .addScaledVector(right, move.right ?? 0)
      .add(new THREE.Vector3(0, 0, move.up ?? 0))
  }

  /** Moves a free camera to behind the followed player at the next frame; it stays free. */
  placeFreeBehindFollowed(): void {
    if (this.mode === 'free') this.freeJump = true
  }

  /** The map seen from above, for a radar; built once, null without a map. */
  radar(): Radar | null {
    if (this.radarMap === undefined) this.radarMap = this.mapGroup ? buildRadar(this.mapGroup) : null
    return this.radarMap
  }

  /** The followed player's living teammates, by the team their model says. */
  private teammates(sample: ReplayFrameSample, followed: number): ReplayPlayerFrame[] {
    const team = teamOfModel(sample.players.find((player) => player.entityIndex === followed)?.model ?? '')
    if (!team) return []
    return sample.players.filter(
      (player) =>
        player.alive &&
        player.entityIndex !== followed &&
        teamOfModel(player.model) === team &&
        (Number(player.entity.effects) & EF_NODRAW) === 0
    )
  }

  private xrayAllies(sample: ReplayFrameSample, followed: number): XrayAlly[] {
    const allies: XrayAlly[] = []
    for (const player of this.teammates(sample, followed)) {
      const visual = this.players.get(player.entityIndex)
      if (!visual) continue
      const health = sample.hud.health[player.entityIndex]
      const { feet, height } = standing(player)
      allies.push({
        groups: visual.weapon ? [visual.studio.group, visual.weapon.studio.group] : [visual.studio.group],
        // Full health has no red at all, not a sliver at the soles.
        redBelow: health === undefined || health >= 100 ? null : feet + height * (1 - Math.max(health, 0) / 100),
        floor: feet + XRAY_FLOOR_CLEARANCE
      })
    }
    return allies
  }

  /**
   * Where each teammate's label goes on a canvas of the given size, for the
   * frame last rendered. Teammates behind the camera have none.
   */
  allyTags(sample: ReplayFrameSample, followed: number, width: number, height: number): AllyTag[] {
    if (!this.allies) return []
    const tags: AllyTag[] = []
    const point = new THREE.Vector3()
    const eye = this.camera.position
    for (const player of this.teammates(sample, followed)) {
      const [x, y, z] = player.transform.origin
      // Near the top of the classic player model, as the game anchors it.
      point.set(x, y, z + 34)
      const ahead = point.clone().sub(eye).dot(this.camera.getWorldDirection(new THREE.Vector3()))
      if (ahead <= 8) continue
      point.project(this.camera)
      if (Math.abs(point.x) > 1.33 || Math.abs(point.y) > 1.33) continue
      const health = sample.hud.health[player.entityIndex]
      const weapon = weaponFromModel(player.weaponModel)
      tags.push({
        x: ((point.x + 1) / 2) * width,
        y: ((1 - point.y) / 2) * height,
        depth: ahead,
        name: player.name,
        health: health === undefined ? null : Math.min(Math.max(Math.round(health), 0), 100),
        icon: weapon ? killIconName(weapon) : null
      })
    }
    return tags
  }

  dispose(): void {
    this.xray.dispose()
    this.holes?.dispose()
    for (const visual of this.players.values()) {
      visual.studio.dispose()
      visual.weapon?.studio.dispose()
    }
    for (const object of this.objects.values()) object.studio.dispose()
    this.effects?.dispose()
    for (const attached of this.readyViewAttachments.values()) attached.studio.dispose()
    this.renderer.dispose()
  }
}
