// HLTV demos carry no ammo counts, so the HUD estimates them: a full magazine
// and full reserve the first time a weapon is seen, one round per shot, and a
// refill from the reserve when a reload animation finishes.

/** CS 1.6 magazine size and maximum reserve. */
export const WEAPON_AMMO: Record<string, [number, number]> = {
  ak47: [30, 90], m4a1: [30, 90], aug: [30, 90], sg552: [30, 90], famas: [25, 90], galil: [35, 90],
  awp: [10, 30], scout: [10, 90], g3sg1: [20, 90], sg550: [30, 90], m249: [100, 200],
  mp5navy: [30, 120], tmp: [30, 120], p90: [50, 100], ump45: [25, 100], mac10: [30, 100],
  m3: [8, 32], xm1014: [7, 32],
  deagle: [7, 35], usp: [12, 100], glock18: [20, 120], p228: [13, 52], fiveseven: [20, 100], elite: [30, 120]
}

/** Weapon name for a third-person model: `models/p_mp5.mdl` → `mp5navy`. */
export const weaponFromModel = (model: string | null | undefined): string | null => {
  const path = model?.replace(/\\/g, '/')
  const name = (
    path?.match(/\/p_(?:shield_)?([a-z0-9]+)\.mdl$/i)?.[1] ??
    // A skin: models/<set>/<weapon>/<hash>/p.mdl.
    path?.match(/\/([a-z0-9]+)\/[a-f0-9]{8,}\/p\.mdl$/i)?.[1]
  )?.toLowerCase()
  if (!name) return null
  return name === 'mp5' ? 'mp5navy' : name
}

/** A clip below zero is a weapon with no magazine: only `reserve`, how many are carried, shows. */
export type AmmoCount = { clip: number; reserve: number }

/**
 * Weapons counted by how many are carried. The recording does not say how
 * many, so one is shown while it is in the hand (a second flashbang is not known).
 */
const CARRIED = new Set(['hegrenade', 'flashbang', 'smokegrenade', 'c4'])
export const carriedCount = (weapon: string | null): AmmoCount | null =>
  weapon && CARRIED.has(weapon) ? { clip: -1, reserve: 1 } : null

export class AmmoEstimator {
  private readonly weapons = new Map<string, AmmoCount>()
  private reloading = false

  /** Feeds one sample: the held weapon, shots fired since the last sample, and whether a reload animation plays. */
  update(weapon: string | null, shots: number, reloading: boolean): void {
    const ammo = weapon ? this.ensure(weapon) : null
    if (ammo && weapon) {
      for (let shot = 0; shot < shots; shot++) {
        // No gun fires from an empty magazine: a shot at zero means a reload
        // the demo did not show, so refill from the reserve first.
        if (ammo.clip === 0) this.refill(weapon, ammo)
        ammo.clip = Math.max(0, ammo.clip - 1)
      }
    }
    if (this.reloading && !reloading && ammo && weapon) {
      this.refill(weapon, ammo)
    }
    this.reloading = reloading
  }

  private refill(weapon: string, ammo: AmmoCount): void {
    const [magazine] = WEAPON_AMMO[weapon]
    const taken = Math.min(magazine - ammo.clip, ammo.reserve)
    ammo.clip += taken
    ammo.reserve -= taken
  }

  get(weapon: string | null): AmmoCount | null {
    return weapon && WEAPON_AMMO[weapon] ? { ...this.ensure(weapon)! } : null
  }

  private ensure(weapon: string): AmmoCount | null {
    const limits = WEAPON_AMMO[weapon]
    if (!limits) return null
    let ammo = this.weapons.get(weapon)
    if (!ammo) {
      ammo = { clip: limits[0], reserve: limits[1] }
      this.weapons.set(weapon, ammo)
    }
    return ammo
  }
}
