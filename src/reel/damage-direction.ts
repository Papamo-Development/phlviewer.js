// The CS 1.6 damage indicator: the four `640_pain` arcs around the crosshair.
// The game places them from the `Damage` message, which only the hit player
// receives, so an HLTV demo lacks it. The demo does carry every health drop;
// the reel points the arcs at the player who most likely fired that moment.

type Vec3 = readonly [number, number, number]

/** Strength of each arc, 0–1: front, right, rear, left (the sprite's frame order). */
export type DamageSides = [number, number, number, number]

export type DamageHit = { time: number; sides: DamageSides }

/** Arcs are drawn while above this and fade at FADE_RATE per second, as in the HL client. */
export const PAIN_VISIBLE = 0.4
const FADE_RATE = 2
const SIDE_THRESHOLD = 0.3

/**
 * Arc strengths for damage from `from` to a player at `origin` facing `yaw`
 * degrees, as CHudHealth::CalcDamageDirection works them out. Damage with no
 * source, such as a fall or the bomb, lights all four.
 */
export const damageSides = (origin: Vec3, yaw: number, from: Vec3 | null): DamageSides => {
  if (!from) return [1, 1, 1, 1]
  const dx = from[0] - origin[0]
  const dy = from[1] - origin[1]
  const length = Math.hypot(dx, dy)
  if (length < 1) return [1, 1, 1, 1]
  const radians = (yaw * Math.PI) / 180
  const front = (dx * Math.cos(radians) + dy * Math.sin(radians)) / length
  // GoldSrc's right vector for a level view is (sin yaw, -cos yaw).
  const side = (dx * Math.sin(radians) - dy * Math.cos(radians)) / length
  const sides: DamageSides = [0, 0, 0, 0]
  if (front > SIDE_THRESHOLD) sides[0] = front
  if (side > SIDE_THRESHOLD) sides[1] = side
  if (-front > SIDE_THRESHOLD) sides[2] = -front
  if (-side > SIDE_THRESHOLD) sides[3] = -side
  return sides
}

/** Arc strengths at `time`: each hit sets a side to at least its value, then it fades. */
export const damageAt = (hits: readonly DamageHit[], time: number): DamageSides => {
  const result: DamageSides = [0, 0, 0, 0]
  for (const hit of hits) {
    const age = time - hit.time
    if (age < 0 || age > 1 / FADE_RATE) continue
    for (let side = 0; side < 4; side++) {
      if (hit.sides[side] <= PAIN_VISIBLE) continue
      result[side] = Math.max(result[side], hit.sides[side] - age * FADE_RATE)
    }
  }
  return result
}

export type AttackerCandidate = {
  /** Eye position. */
  eye: Vec3
  /** Unit view direction. */
  forward: Vec3
  /** Seconds since this player last fired, Infinity when unknown. */
  sinceShot: number
}

/** Furthest a candidate's aim may be from the victim, in degrees, to count. */
const MAX_AIM_ERROR = 25
/** Recent fire counts as this many degrees closer. */
const SHOT_BONUS = 15

/**
 * The likeliest attacker of a player at `target`: an enemy aiming closest at
 * them, preferring one who just fired. Null when nobody aims near them.
 */
export const likeliestAttacker = <T extends AttackerCandidate>(target: Vec3, candidates: readonly T[]): T | null => {
  let best: T | null = null
  let bestScore = Infinity
  for (const candidate of candidates) {
    const dx = target[0] - candidate.eye[0]
    const dy = target[1] - candidate.eye[1]
    const dz = target[2] - candidate.eye[2]
    const length = Math.hypot(dx, dy, dz)
    if (length < 1) continue
    const cosine = (dx * candidate.forward[0] + dy * candidate.forward[1] + dz * candidate.forward[2]) / length
    const error = (Math.acos(Math.min(1, Math.max(-1, cosine))) * 180) / Math.PI
    if (error > MAX_AIM_ERROR) continue
    const score = error - (candidate.sinceShot < 0.3 ? SHOT_BONUS : 0)
    if (score < bestScore) {
      bestScore = score
      best = candidate
    }
  }
  return best
}
