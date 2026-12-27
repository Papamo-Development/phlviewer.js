/** The poses of a CS 1.6 player model that show a weapon, by sequence number: [first, last, pose]. */
const POSES: readonly (readonly [number, number, string])[] = [
  [10, 15, 'carbine'],
  [16, 21, 'onehanded'],
  [22, 29, 'dualpistols'],
  [30, 35, 'rifle'],
  [36, 41, 'mp5'],
  [42, 47, 'shotgun'],
  [48, 53, 'm249'],
  [56, 59, 'grenade'],
  [60, 64, 'c4'],
  [65, 72, 'dualpistols'],
  [73, 76, 'knife'],
  [77, 82, 'ak47']
]

/**
 * The weapons held in each pose, from the game's own deploy calls, the most
 * used first. The M4 really is a "rifle" and the FAMAS a "carbine".
 */
const POSE_WEAPONS: Readonly<Record<string, readonly string[]>> = {
  carbine: ['famas', 'aug', 'p90', 'ump45'],
  onehanded: ['usp', 'glock18', 'deagle', 'p228', 'fiveseven', 'mac10', 'tmp'],
  dualpistols: ['elite'],
  rifle: ['m4a1', 'awp', 'scout', 'sg550'],
  mp5: ['mp5navy', 'sg552', 'g3sg1'],
  shotgun: ['m3'],
  m249: ['m249', 'xm1014'],
  grenade: ['hegrenade', 'flashbang', 'smokegrenade'],
  c4: ['c4'],
  knife: ['knife'],
  ak47: ['ak47', 'galil']
}

/** The weapons a player in this model sequence can hold; empty when the pose shows none, as in a flinch. */
export const weaponsOfSequence = (sequence: number): readonly string[] => {
  const pose = POSES.find(([first, last]) => sequence >= first && sequence <= last)
  return pose ? POSE_WEAPONS[pose[2]] : []
}

const eventWeapon = (name: string): string => {
  if (name === 'mp5n' || name === 'mp5') return 'mp5navy'
  if (name.startsWith('elite')) return 'elite'
  return name.startsWith('knife') ? 'knife' : name
}

export type SlotShot = { time: number; weapon: string }

/**
 * The weapon a living player most likely holds when the recording does not
 * say. The pose narrows it to a few weapons; the player's nearest shot with
 * one of them decides, first within this life and then in the whole match.
 * `skinned` are the weapons that have a skin on this server: only those can
 * be the hidden one. Null when the pose shows no weapon.
 */
export const likelyWeapon = (options: {
  sequence: number
  time: number
  shots: readonly SlotShot[]
  /** When this player slot died, in order. */
  deaths: readonly number[]
  skinned: ReadonlySet<string>
  team: 'ct' | 'terrorist' | null
}): string | null => {
  const posed = weaponsOfSequence(options.sequence)
  if (posed.length === 0) return null
  const skinned = posed.filter((weapon) => options.skinned.has(weapon))
  const candidates = skinned.length > 0 ? skinned : posed
  if (candidates.length === 1) return candidates[0]
  let from = Number.NEGATIVE_INFINITY
  let until = Number.POSITIVE_INFINITY
  for (const death of options.deaths) {
    if (death <= options.time) from = death
    else {
      until = death
      break
    }
  }
  let inLife: { weapon: string; away: number } | null = null
  let anywhere: { weapon: string; away: number } | null = null
  for (const shot of options.shots) {
    const weapon = eventWeapon(shot.weapon)
    if (!candidates.includes(weapon)) continue
    const away = Math.abs(shot.time - options.time)
    if (!anywhere || away < anywhere.away) anywhere = { weapon, away }
    if (shot.time > from && shot.time <= until && (!inLife || away < inLife.away)) inLife = { weapon, away }
  }
  if (inLife) return inLife.weapon
  if (anywhere) return anywhere.weapon
  // A terrorist starts with the Glock, a counter-terrorist with the USP.
  if (options.team === 'terrorist' && candidates.includes('glock18')) return 'glock18'
  return candidates[0]
}

/**
 * When the gun that now shows began to come up. Between two drawn frames the
 * recording says when the player changed weapon; on a slow page that is well
 * before `time`, and counting from the frame would hold the gun, which starts
 * below the picture, out of sight. Anything older than the last frame is
 * another change, so the gun starts now.
 */
export const raisedAt = (since: number | null, time: number, sinceLastFrame: number): number =>
  since !== null && since > time - sinceLastFrame && since < time ? since : time

const SKIN_HELD_MODEL = /^models\/.+\/([a-z0-9]+)\/[a-f0-9]{8,}\/p\.mdl$/

/** The held models of weapon skins a server precached, by weapon. */
export const skinHeldModels = (modelNames: readonly string[]): Map<string, string[]> => {
  const models = new Map<string, string[]>()
  for (const name of modelNames) {
    const path = name.replace(/\\/g, '/').toLowerCase()
    const folder = path.match(SKIN_HELD_MODEL)?.[1]
    if (!folder || folder.startsWith('player_')) continue
    const weapon = eventWeapon(folder)
    const known = models.get(weapon) ?? []
    if (!known.includes(path)) models.set(weapon, [...known, path])
  }
  return models
}

/** The model to draw for a worked-out weapon: its skin when the match has only one, else the stock gun. */
export const heldModelOf = (weapon: string, skins: ReadonlyMap<string, readonly string[]>): string => {
  const known = skins.get(weapon) ?? []
  return known.length === 1 ? known[0] : `models/p_${weapon === 'mp5navy' ? 'mp5' : weapon}.mdl`
}
