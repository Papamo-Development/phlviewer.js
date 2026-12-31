import { isFirearmEvent } from '../Replay/WeaponPlayback.ts'
import { weaponFromModel } from './ammo-estimate.ts'
import { hudScale } from './hud-text.ts'
import type { ReplayFrameSample } from './replay-session.ts'

type HudContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
type Picture = HTMLCanvasElement | OffscreenCanvas
type Rgb = readonly [number, number, number]

// The crosshair and the sniper scope as the game's client draws them
// (CHudAmmo::DrawCrosshair, CHudAmmo::DrawSpriteCrosshair and
// CHudSniperScope::Draw). Like the rest of the HUD they are laid out for a
// screen 480 pixels tall and enlarged to the picture.

/** The game's weapon numbers, which index its crosshair table. */
const WEAPON_IDS: Record<string, number> = {
  p228: 1, scout: 3, hegrenade: 4, xm1014: 5, c4: 6, mac10: 7, aug: 8, smokegrenade: 9, elite: 10,
  fiveseven: 11, ump45: 12, sg550: 13, galil: 14, famas: 15, usp: 16, glock18: 17, awp: 18, mp5navy: 19,
  m249: 20, m3: 21, m4a1: 22, tmp: 23, g3sg1: 24, flashbang: 25, deagle: 26, sg552: 27, ak47: 28,
  knife: 29, p90: 30
}

/**
 * The game's `Distances` table by weapon number minus one: the gap from the
 * centre to each bar at rest, and how much one shot adds to it.
 */
const DISTANCES: readonly (readonly [number, number])[] = [
  [8, 3], [4, 3], [5, 3], [8, 3], [9, 4], [6, 3], [9, 3], [3, 3], [8, 3], [4, 3],
  [8, 3], [6, 3], [5, 3], [4, 3], [4, 3], [8, 3], [8, 3], [8, 3], [6, 3], [6, 3],
  [8, 6], [4, 3], [7, 3], [6, 4], [8, 3], [8, 3], [5, 3], [4, 4], [7, 3], [7, 3]
]
/** What a weapon the table does not know gets. */
const UNKNOWN_WEAPON: readonly [number, number] = [4, 3]

/** The gap never grows past this from shooting. */
const MAX_SHOT_DISTANCE = 15
/** Bars are this long at rest. */
const BAR_LENGTH = 5
/** The game's cl_crosshair_color default; CS 1.3 has this green built in. */
export const CROSSHAIR_COLOR: Rgb = [50, 250, 50]
/** How bright the bars are before the first frame, right after a shot at most, and at rest. */
const START_ALPHA = 200
const SHOT_ALPHA_STEP = 40
const MIN_ALPHA = 120
const FULL_ALPHA = 255

/**
 * The game moves the crosshair once per drawn frame, not per second, so how
 * fast the gap closes depends on the player's frame rate. A recording does
 * not say what it was; 100 a second is what players of these games run.
 */
export const CROSSHAIR_FRAME_RATE = 100
/** A step longer than this is a jump in time, not play: the crosshair starts at rest again. */
const LONGEST_STEP = 1

/** The game's accuracy flags: which of jumping, running and crouching change a weapon's gap. */
const AIR = 1
const SPEED = 2
const DUCK = 4

/** GetWeaponAccuracyFlags, without the silencer and burst states a recording does not carry. */
const accuracyFlags = (weapon: string | null): number => {
  switch (weapon) {
    case 'p228': case 'fiveseven': case 'deagle': case 'usp': case 'glock18':
      return DUCK | SPEED | AIR
    case 'mac10': case 'ump45': case 'mp5navy': case 'tmp':
      return AIR
    case 'aug': case 'galil': case 'm249': case 'sg552': case 'ak47': case 'p90': case 'famas': case 'm4a1':
      return SPEED | AIR
    default:
      return 0
  }
}

/** At this speed or more a running player's gap widens; the pistols widen at any speed. */
const runSpeed = (weapon: string | null): number => {
  switch (weapon) {
    case 'p90': return 170
    case 'aug': case 'galil': case 'famas': case 'm249': case 'm4a1': case 'sg552': case 'ak47': return 140
    default: return 0
  }
}

/** Weapons the game gives no crosshair: the player aims them through the scope. */
export const SCOPED_WEAPONS = new Set(['awp', 'scout', 'g3sg1', 'sg550'])
export const hasCrosshair = (weapon: string | null): boolean => !weapon || !SCOPED_WEAPONS.has(weapon)

/** What the player is doing, as far as it changes the crosshair. */
export type CrosshairStance = {
  /** False while jumping or falling. */
  onGround: boolean
  /** Fully crouched. */
  ducking: boolean
  /** Units a second, in all three directions as the game measures it. */
  speed: number
}

const STANDING: CrosshairStance = { onGround: true, ducking: false, speed: 0 }

/** The table's gap and per-shot growth for a weapon name such as `ak47`. */
export const weaponDistances = (weapon: string | null): readonly [number, number] => {
  const id = weapon ? WEAPON_IDS[weapon] : undefined
  return id ? DISTANCES[id - 1] : UNKNOWN_WEAPON
}

/**
 * The smallest gap a weapon has in a stance (the `iDistance` the game works
 * out every frame): doubled in the air, half when crouched with a pistol,
 * half as much again when running. The game keeps it in a whole number.
 */
export const restingDistance = (weapon: string | null, stance: CrosshairStance = STANDING): number => {
  let distance = weaponDistances(weapon)[0]
  const flags = accuracyFlags(weapon)
  if (!flags) return distance
  if (stance.onGround || !(flags & AIR)) {
    if (stance.ducking && flags & DUCK) distance = Math.trunc(distance * 0.5)
    else if (flags & SPEED && stance.speed >= runSpeed(weapon)) distance = Math.trunc(distance * 1.5)
  } else distance *= 2
  return distance
}

/** What to draw: the gap and bar length in HUD pixels and the brightness, 0 to 255. */
export type CrosshairLook = { distance: number; length: number; alpha: number }

/** The crosshair of a weapon nobody has fired for a while, standing still. */
export const restingCrosshair = (weapon: string | null = null, stance: CrosshairStance = STANDING): CrosshairLook => ({
  distance: restingDistance(weapon, stance),
  length: BAR_LENGTH,
  alpha: FULL_ALPHA
})

/**
 * One player's crosshair over time. It repeats the game's per-frame
 * arithmetic: a frame with a new shot widens the gap and dims the bars, every
 * other frame closes the gap a little and brightens them, and the gap never
 * goes below what the weapon and stance give.
 */
export class CrosshairState {
  private distance = 0
  private alpha = START_ALPHA
  private time: number | null = null
  /** The part of a game frame left over from the last step. */
  private carry = 0
  /** Shots not yet shown, when a step was shorter than a game frame. */
  private pendingShots = 0

  /** Moves the crosshair to `time` and returns how it looks then. */
  update(time: number, weapon: string | null, shots: number, stance: CrosshairStance = STANDING): CrosshairLook {
    const resting = restingDistance(weapon, stance)
    const step = this.time === null ? -1 : time - this.time
    if (step < 0 || step > LONGEST_STEP) {
      // The start, a seek backwards or a jump ahead: what came before is unknown.
      this.distance = resting
      this.alpha = FULL_ALPHA
      this.carry = 0
      this.pendingShots = 0
    } else {
      this.pendingShots += shots
      const frames = step * CROSSHAIR_FRAME_RATE + this.carry
      const whole = Math.floor(frames + 1e-9)
      this.carry = frames - whole
      const growth = weaponDistances(weapon)[1]
      for (let frame = 0; frame < whole; frame++) {
        // One shot a frame; more shots than frames count once each frame, as in the game.
        if (this.pendingShots > 0) {
          this.pendingShots = frame === whole - 1 ? 0 : this.pendingShots - 1
          this.distance = Math.min(this.distance + growth, MAX_SHOT_DISTANCE)
          this.alpha = Math.max(this.alpha - SHOT_ALPHA_STEP, MIN_ALPHA)
        } else {
          this.distance -= this.distance * 0.013 + 0.1
          this.alpha += 2
        }
        this.distance = Math.max(this.distance, resting)
        this.alpha = Math.min(this.alpha, FULL_ALPHA)
      }
      // A change of weapon or stance shows at once, as the game checks it every frame.
      this.distance = Math.max(this.distance, resting)
    }
    this.time = time
    return {
      distance: this.distance,
      length: Math.trunc((this.distance - resting) * 0.5 + BAR_LENGTH),
      alpha: this.alpha
    }
  }
}

/** Faster than this up or down, a player is in the air: no walkable slope gives as much. */
const AIR_SPEED = 180

/**
 * The crosshairs of every player in a recording, fed one sample at a time.
 * A recording has no velocity and no "on the ground" flag, so the speed comes
 * from how far a player moved since the last sample, and being in the air
 * from the jump animation or a fast change of height.
 */
export class CrosshairTracker {
  private readonly players = new Map<number, { state: CrosshairState; origin: number[]; look: CrosshairLook }>()
  private time: number | null = null

  /**
   * Feeds one sample. `jumping` says whether a player's legs play the jump
   * animation; leave it out when the models are not known.
   */
  track(sample: ReplayFrameSample, jumping?: (player: ReplayFrameSample['players'][number]) => boolean): void {
    const step = this.time === null ? -1 : sample.time - this.time
    // After a seek the old positions say nothing about speed.
    if (step < 0 || step > LONGEST_STEP) this.players.clear()
    this.time = sample.time
    for (const player of sample.players) {
      if (!player.alive) {
        this.players.delete(player.entityIndex)
        continue
      }
      const weapon = weaponFromModel(player.weaponModel)
      const shots = sample.shots.filter((shot) => shot.entityIndex === player.entityIndex && isFirearmEvent(shot.weapon)).length
      const origin = player.transform.origin
      let known = this.players.get(player.entityIndex)
      let stance = { ...STANDING, ducking: Number(player.entity?.usehull) === 1 }
      if (known && step > 0) {
        const velocity = [0, 1, 2].map((axis) => (origin[axis] - known!.origin[axis]) / step)
        stance = {
          ...stance,
          speed: Math.hypot(velocity[0], velocity[1], velocity[2]),
          onGround: !(jumping?.(player) || Math.abs(velocity[2]) > AIR_SPEED)
        }
      } else if (known && step === 0) {
        // The same moment drawn again: nothing changes.
        continue
      }
      if (!known) this.players.set(player.entityIndex, (known = { state: new CrosshairState(), origin: [...origin], look: restingCrosshair(weapon) }))
      known.look = known.state.update(sample.time, weapon, shots, stance)
      known.origin = [...origin]
    }
  }

  /** The crosshair of a player at the last sample; null for someone not tracked, such as the dead. */
  look(entityIndex: number): CrosshairLook | null {
    return this.players.get(entityIndex)?.look ?? null
  }
}

export type CrosshairOptions = {
  /** cl_crosshair_color; the default green when left out. */
  color?: Rgb
  /** cl_crosshair_translucent: true (the default) adds the bars to the picture, false paints them over it. */
  translucent?: boolean
}

/**
 * Draws the four bars where CHudAmmo::DrawCrosshair puts them on a 640×480
 * screen: one HUD pixel thick, `length` long, starting `distance` from the
 * centre, with the game's whole-pixel rounding (which is why the left and
 * upper bars sit one pixel closer than the others).
 */
export const drawCrosshair = (
  context: HudContext,
  width: number,
  height: number,
  look: CrosshairLook,
  options: CrosshairOptions = {}
): void => {
  const scale = hudScale(height)
  const screenWidth = Math.round(width / scale)
  const screenHeight = Math.round(height / scale)
  const centreX = Math.trunc(screenWidth / 2)
  const centreY = Math.trunc(screenHeight / 2)
  const { distance, length } = look
  const [red, green, blue] = options.color ?? CROSSHAIR_COLOR
  context.save()
  // FillRGBA adds colour times alpha to the picture; FillRGBABlend mixes it in.
  context.globalCompositeOperation = options.translucent === false ? 'source-over' : 'lighter'
  context.globalAlpha = Math.min(1, Math.max(0, look.alpha / 255))
  context.fillStyle = `rgb(${red}, ${green}, ${blue})`
  const fill = (x: number, y: number, wide: number, tall: number) =>
    context.fillRect(Math.trunc(x) * scale, Math.trunc(y) * scale, wide * scale, tall * scale)
  fill(centreX - distance - length + 1, centreY, length, 1)
  fill(centreX + distance, centreY, length, 1)
  fill(centreX, centreY - distance - length + 1, 1, length)
  fill(centreX, centreY + distance, 1, length)
  context.restore()
}

/** A game picture ready to draw, in HUD pixels. */
export type ScopePicture = { image: Picture; width: number; height: number }

/**
 * What the scope is made of. CS 1.3 builds it for a 640×480 screen from eight
 * black sprites around the weapon's own 256×256 zoom sprite; CS 1.6 stretches
 * four quarter-circle pictures over a square as tall as the screen.
 */
export type ScopeArt = {
  /** The zoom sprite named in `sprites/weapon_<name>.txt`, by weapon: thin lines with dots. */
  zoom: ReadonlyMap<string, ScopePicture>
  /** CS 1.3: the pieces around the middle by name, such as `top_left`. */
  pieces: ReadonlyMap<string, ScopePicture> | null
  /** CS 1.6: the corners of the lens from the top left, clockwise. */
  arcs: readonly [ScopePicture, ScopePicture, ScopePicture, ScopePicture] | null
}

/**
 * The opacity of a 32-bit TGA, as a black picture with that opacity. The
 * game draws the scope corners in black through the file's alpha channel.
 */
export const tgaBlackMask = (buffer: ArrayBuffer): { width: number; height: number; data: Uint8Array } | null => {
  const bytes = new Uint8Array(buffer)
  if (bytes.length < 18) return null
  const type = bytes[2]
  const width = bytes[12] | (bytes[13] << 8)
  const height = bytes[14] | (bytes[15] << 8)
  const depth = bytes[16]
  // Rows run bottom to top unless this bit says otherwise.
  const topDown = (bytes[17] & 0x20) !== 0
  if (bytes[1] !== 0 || depth !== 32 || (type !== 2 && type !== 10) || !width || !height) return null
  const data = new Uint8Array(width * height * 4)
  let from = 18 + bytes[0]
  let pixel = 0
  const put = (alpha: number) => {
    const row = Math.trunc(pixel / width)
    const column = pixel - row * width
    data[((topDown ? row : height - 1 - row) * width + column) * 4 + 3] = alpha
    pixel++
  }
  const total = width * height
  while (pixel < total && from < bytes.length) {
    if (type === 2) {
      put(bytes[from + 3])
      from += 4
      continue
    }
    const count = (bytes[from] & 0x7f) + 1
    const run = (bytes[from] & 0x80) !== 0
    from++
    for (let index = 0; index < count && pixel < total; index++) {
      put(bytes[from + 3])
      if (!run) from += 4
    }
    if (run) from += 4
  }
  return { width, height, data }
}

/** The CS 1.3 scope sprites around the middle, by file name. */
export const SCOPE_PIECES = ['top_left', 'top', 'top_right', 'left', 'right', 'bottom_left', 'bottom', 'bottom_right'] as const

/** The screen the CS 1.3 scope pieces are made for. */
const PIECE_SCREEN_WIDTH = 640

/**
 * Where the CS 1.3 scope pieces go on a 640 pixel wide screen: three columns
 * 192, 256 and 192 wide and three rows 112, 256 and 112 tall, the middle one
 * left for the zoom sprite.
 */
const PIECE_PLACES: Record<(typeof SCOPE_PIECES)[number], readonly [number, number]> = {
  top_left: [0, 0], top: [192, 0], top_right: [448, 0],
  left: [0, 112], right: [448, 112],
  bottom_left: [0, 368], bottom: [192, 368], bottom_right: [448, 368]
}

/** The scope before the game files are known: black around a round lens, a thin line across and down. */
const drawPlainScope = (context: HudContext, width: number, height: number): void => {
  const cx = width / 2
  const cy = height / 2
  const radius = Math.min(width, height) / 2
  context.fillStyle = '#000'
  context.beginPath()
  context.rect(0, 0, width, height)
  context.arc(cx, cy, radius, 0, Math.PI * 2, true)
  context.fill('evenodd')
  const line = Math.max(1, Math.round(hudScale(height)))
  context.fillRect(0, Math.round(cy - line / 2), width, line)
  context.fillRect(Math.round(cx - line / 2), 0, line, height)
}

/**
 * The sniper scope. With CS 1.3 art it is the game's nine sprites as on a
 * 640×480 screen, black beyond them on a wider picture. With CS 1.6 art it
 * is CHudSniperScope::Draw: the four corners over a square as tall as the
 * screen, black to the sides, a line one pixel below the middle and one a
 * pixel left of it, and the weapon's zoom sprite in the centre as
 * CHudAmmo::Draw adds it. Draw it under the HUD numbers, as the game does.
 */
export const drawScope = (
  context: HudContext,
  width: number,
  height: number,
  art: ScopeArt | null = null,
  weapon: string | null = null
): void => {
  context.save()
  if (!art || (!art.pieces && !art.arcs)) {
    drawPlainScope(context, width, height)
    context.restore()
    return
  }
  const scale = hudScale(height)
  const screenWidth = Math.round(width / scale)
  const screenHeight = Math.round(height / scale)
  context.fillStyle = '#000'
  context.imageSmoothingEnabled = !Number.isInteger(scale)
  const put = (picture: ScopePicture, x: number, y: number, wide = picture.width, tall = picture.height) =>
    context.drawImage(picture.image, x * scale, y * scale, wide * scale, tall * scale)
  const fill = (x: number, y: number, wide: number, tall: number) => {
    if (wide > 0 && tall > 0) context.fillRect(x * scale, y * scale, wide * scale, tall * scale)
  }
  // DrawSpriteCrosshair: centred, in whole pixels, see-through where the sprite has holes.
  const zoom = art.zoom.get(weapon ?? '') ?? art.zoom.get('awp') ?? art.zoom.values().next().value
  const putZoom = () => {
    if (zoom) put(zoom, Math.trunc((screenWidth - zoom.width) / 2), Math.trunc((screenHeight - zoom.height) / 2))
  }
  if (art.pieces) {
    const left = Math.trunc((screenWidth - PIECE_SCREEN_WIDTH) / 2)
    for (const name of SCOPE_PIECES) {
      const piece = art.pieces.get(name)
      if (piece) put(piece, left + PIECE_PLACES[name][0], PIECE_PLACES[name][1])
    }
    fill(0, 0, left, screenHeight)
    fill(left + PIECE_SCREEN_WIDTH, 0, screenWidth - left - PIECE_SCREEN_WIDTH, screenHeight)
    putZoom()
    context.restore()
    return
  }
  const arcs = art.arcs as NonNullable<ScopeArt['arcs']>
  const left = (screenWidth - screenHeight) / 2
  const right = left + screenHeight
  const centreX = screenWidth / 2
  const centreY = screenHeight / 2
  // The corner pictures are stretched, so they are smoothed as the game's are.
  context.imageSmoothingEnabled = true
  put(arcs[0], left, 0, centreX - left, centreY)
  put(arcs[1], centreX, 0, right - centreX, centreY)
  put(arcs[2], centreX, centreY, right - centreX, screenHeight - centreY)
  put(arcs[3], left, centreY, centreX - left, screenHeight - centreY)
  fill(0, 0, left + 2, screenHeight)
  fill(right, 0, screenWidth - right, screenHeight)
  fill(left, centreY + 1, right - left, 1)
  fill(centreX - 1, 0, 1, screenHeight)
  context.imageSmoothingEnabled = !Number.isInteger(scale)
  putZoom()
  context.restore()
}
