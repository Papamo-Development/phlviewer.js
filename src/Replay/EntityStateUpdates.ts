export const removeEntitiesWithoutReplacement = (
  entities: any[],
  entityStates: any[],
  removedEntityIndices: number[] = []
) => {
  for (const entityIndex of removedEntityIndices) {
    if (!entityStates[entityIndex]) delete entities[entityIndex]
  }
}

export const isPlayerEntityIndex = (entityIndex: number, maxPlayers: number) =>
  entityIndex > 0 && entityIndex <= maxPlayers

export const mergeEntityState = (baseline: any, previous: any, delta: any) => ({
  ...baseline,
  ...previous,
  ...delta
})

const MAX_PLAYER_DELTA_DISTANCE = 16384
const PLAYER_EFFECT_MASK = 0xff

export const isPlausiblePlayerEntityDelta = (previous: any, delta: any) => {
  if (
    Number.isFinite(delta.effects) &&
    (!Number.isInteger(delta.effects) || delta.effects < 0 || (delta.effects & ~PLAYER_EFFECT_MASK) !== 0)
  ) return false
  if (!previous) return true
  for (let axis = 0; axis < 3; axis++) {
    const key = `origin[${axis}]`
    if (
      Number.isFinite(previous[key]) && Number.isFinite(delta[key]) &&
      Math.abs(delta[key] - previous[key]) > MAX_PLAYER_DELTA_DISTANCE
    ) return false
  }
  return true
}
