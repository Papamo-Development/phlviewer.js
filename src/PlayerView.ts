// GoldSrc's HLTV in-eye view is rendered below the followed player's weapon
// origin. A standing player uses a 20-unit spectator camera offset even though
// weapon traces originate from the usual 28-unit standing view offset.
export const getSpectatorEyeHeight = (solid: number | undefined, useHull: number | undefined) => {
  if (solid === 0) return -8
  if (useHull === 1) return 12
  return 20
}
