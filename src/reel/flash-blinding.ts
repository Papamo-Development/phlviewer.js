/** A blinding flash for the followed player: full white, then fading out. */
export type Blinding = { start: number; hold: number; fade: number }

/** What the followed player sees of a point: its distance, and how head-on (-1 to 1). */
export type FlashView = { distance: number; facing: number }

// A flashbang blinds fully up close and not at all past this distance.
const FLASH_RANGE = 1500

/**
 * How a flashbang going off at `start` blinds the player, given their view of
 * it; null when it is behind a wall (`view` null) or too far. As in the game,
 * closer and more head-on blinds for longer, and a flash behind the player
 * still whites the screen out briefly.
 */
export const blindingFor = (start: number, view: FlashView | null): Blinding | null => {
  if (!view) return null
  const strength = Math.max(0, 1 - view.distance / FLASH_RANGE) * (view.facing > 0.3 ? 1 : 0.35)
  if (strength <= 0.05) return null
  return { start, hold: 2.2 * strength, fade: 0.6 + 2.6 * strength }
}

/** How white the screen is at `time`: 0 to 1. */
export const whiteoutAt = (blindings: readonly Blinding[], time: number): number => {
  let amount = 0
  for (const blinding of blindings) {
    const age = time - blinding.start
    if (age < 0) continue
    const value = age <= blinding.hold ? 1 : 1 - (age - blinding.hold) / blinding.fade
    amount = Math.max(amount, Math.min(1, Math.max(0, value)))
  }
  return amount
}

/** How long the player stays blinded after `time`, out of how long in all; null when not blinded. */
export const blindnessAt = (blindings: readonly Blinding[], time: number): { remaining: number; total: number } | null => {
  let best: { remaining: number; total: number } | null = null
  for (const blinding of blindings) {
    const total = blinding.hold + blinding.fade
    const remaining = blinding.start + total - time
    if (time < blinding.start || remaining <= 0) continue
    if (!best || remaining > best.remaining) best = { remaining, total }
  }
  return best
}
