import type { ReplayFrameSample } from './replay-session.ts'
import { eyeHeight, viewPitchFromEntity } from './view-angles.ts'

export type Vec3 = [number, number, number]
/** One bullet: where it left from and the way it flew. */
export type BulletPath = { from: Vec3; direction: Vec3; shooter: number }

/**
 * Upward and sideways kick of the first shot, their growth per shot, and the
 * most they reach, in degrees: the KickBack values of the game's rules for a
 * player standing still.
 */
const KICK: Record<string, readonly [number, number, number, number, number, number]> = {
  ak47: [1, 0.375, 0.175, 0.0375, 5.75, 1.75],
  aug: [0.625, 0.375, 0.25, 0.0125, 3.5, 2.25],
  famas: [0.625, 0.375, 0.25, 0.0125, 3.5, 2.25],
  galil: [0.65, 0.35, 0.25, 0.015, 3.5, 2.25],
  m249: [0.8, 0.35, 0.3, 0.03, 3.75, 3],
  m4a1: [0.65, 0.35, 0.25, 0.015, 3.5, 2.25],
  mac10: [0.775, 0.425, 0.2, 0.03, 3, 2.75],
  mp5n: [0.25, 0.175, 0.125, 0.02, 2.25, 1.25],
  p90: [0.3, 0.225, 0.125, 0.02, 3.25, 1.25],
  sg552: [0.625, 0.375, 0.25, 0.0125, 4, 2.25],
  tmp: [0.725, 0.375, 0.15, 0.025, 2.75, 2.25],
  ump45: [0.275, 0.2, 0.15, 0.0225, 2.5, 1.5]
}
/** Every other gun kicks up by about this much a shot. */
const SINGLE_KICK = 2
/** A pause this long starts a new burst. */
const BURST_GAP = 0.4
/** More recoil than any gun has, in the hundredths of a degree the event uses. */
const MAX_RECOIL = 1200
/** Guns whose event repeats the upward recoil where the sideways one belongs. */
const PITCH_ONLY = new Set(['awp', 'scout', 'g3sg1', 'sg550', 'usp'])
const PELLETS: Record<string, { count: number; cone: number }> = {
  m3: { count: 9, cone: 0.0675 },
  xm1014: { count: 6, cone: 0.0725 }
}

const radians = (degrees: number): number => (degrees * Math.PI) / 180
const number = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value) ? value : 0)

type Recoil = { up: number; side: number; shots: number; at: number }

/**
 * Works out where bullets went from what a recording holds of each shot: the
 * shooter's eyes and aim, the spread that shot had, and the recoil of the
 * moment. Some servers send the recoil in a unit that overflows, so that only
 * its direction is left; the amount is then rebuilt from the game's rules.
 */
export class BulletPaths {
  private readonly recoil = new Map<number, Recoil>()
  private readonly random: () => number

  constructor(random: () => number = Math.random) {
    this.random = random
  }

  clear(): void {
    this.recoil.clear()
  }

  of(sample: ReplayFrameSample): BulletPath[] {
    const paths: BulletPath[] = []
    for (const shot of sample.shots) {
      const player = sample.players.find((entry) => entry.entityIndex === shot.entityIndex)
      if (!player) continue
      const args = shot.args as Record<string, unknown>
      const weapon = shot.weapon.replace(/^elite_(?:left|right)$/, 'elite')
      const rebuilt = this.kick(shot.entityIndex, weapon, sample.time)
      const read = (value: unknown, amount: number): number => {
        const recorded = number(value)
        return Math.abs(recorded) <= MAX_RECOIL ? recorded / 100 : Math.sign(recorded) * amount
      }
      // The pistols in pairs send other numbers there, and no recoil.
      const up = weapon === 'elite' ? 0 : read(args.iparam1, rebuilt.up)
      const side = weapon === 'elite' || PITCH_ONLY.has(weapon) ? 0 : read(args.iparam2, rebuilt.side)
      const pitch = radians(viewPitchFromEntity(player.transform.angles[0]) + up)
      const yaw = radians(player.transform.angles[1] + side)
      const forward: Vec3 = [Math.cos(pitch) * Math.cos(yaw), Math.cos(pitch) * Math.sin(yaw), -Math.sin(pitch)]
      const right: Vec3 = [Math.sin(yaw), -Math.cos(yaw), 0]
      const above: Vec3 = [Math.sin(pitch) * Math.cos(yaw), Math.sin(pitch) * Math.sin(yaw), Math.cos(pitch)]
      const [x, y, z] = player.transform.origin
      const from: Vec3 = [x, y, z + eyeHeight(player.entity)]
      for (const [across, high] of this.spreads(weapon, args)) {
        const direction = forward.map((value, axis) => value + across * right[axis] + high * above[axis]) as Vec3
        const length = Math.hypot(...direction)
        paths.push({ from, direction: direction.map((value) => value / length) as Vec3, shooter: shot.entityIndex })
      }
    }
    return paths
  }

  private spreads(weapon: string, args: Record<string, unknown>): [number, number][] {
    const pellets = PELLETS[weapon]
    if (pellets) {
      // Two draws added together, as the game spreads pellets around the middle.
      const part = (): number => (this.random() + this.random() - 1) * pellets.cone
      return Array.from({ length: pellets.count }, () => [part(), part()])
    }
    if (weapon === 'elite') {
      const high = number(args.iparam1)
      return [[number(args.fparam2), Math.abs(high) <= 100 ? high / 100 : 0]]
    }
    // The scout sends its spread a thousand times larger.
    const scale = weapon === 'scout' ? 0.001 : 1
    return [[number(args.fparam1) * scale, number(args.fparam2) * scale]]
  }

  /** The recoil this shot leaves with; the kick it gives itself counts for the next one. */
  private kick(shooter: number, weapon: string, time: number): { up: number; side: number } {
    const last = this.recoil.get(shooter)
    const state: Recoil = last && time >= last.at ? last : { up: 0, side: 0, shots: 0, at: time }
    let left = Math.hypot(state.up, state.side)
    const before = left
    for (let passed = time - state.at; passed > 0 && left > 0; passed -= 0.01) {
      left = Math.max(0, left - (10 + left * 0.5) * Math.min(passed, 0.01))
    }
    const keep = before > 0 ? left / before : 0
    const now = { up: state.up * keep, side: state.side * keep }
    const shots = time - state.at > BURST_GAP ? 1 : state.shots + 1
    const table = KICK[weapon]
    if (table) {
      const [up, side, moreUp, moreSide, maxUp, maxSide] = table
      const grown = shots === 1 ? 0 : shots
      this.recoil.set(shooter, {
        up: Math.min(now.up + up + grown * moreUp, maxUp),
        side: Math.min(now.side + side + grown * moreSide, maxSide),
        shots,
        at: time
      })
    } else this.recoil.set(shooter, { up: now.up + (weapon === 'glock18' ? 0 : SINGLE_KICK), side: 0, shots, at: time })
    return now
  }
}
