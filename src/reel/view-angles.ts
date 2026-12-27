import { getSpectatorEyeHeight } from '../PlayerView.ts'

/**
 * GoldSrc stores a player's view pitch in the entity as pitch / -3, as an
 * angle in 0-360. Wrap it to ±180 first: 359.6 means -0.4, not a full turn.
 */
export const viewPitchFromEntity = (networkPitch: number): number => {
  const wrapped = ((((networkPitch + 180) % 360) + 360) % 360) - 180
  return Math.max(-89, Math.min(89, wrapped * -3))
}

/** How far a player's eyes are above their origin: lower while crouching. */
export const eyeHeight = (entity: any): number =>
  getSpectatorEyeHeight(entity?.solid, entity?.usehull)
