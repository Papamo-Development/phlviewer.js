export type EntityTransform = {
  origin: [number, number, number]
  angles: [number, number, number]
}

const component = (entity: any, name: 'origin' | 'angles', axis: number, fallback?: number) => {
  const value = entity?.[`${name}[${axis}]`]
  return Number.isFinite(value) ? Number(value) : fallback
}

export const readEntityTransform = (entity: any): EntityTransform | null => {
  const x = component(entity, 'origin', 0)
  const y = component(entity, 'origin', 1)
  const z = component(entity, 'origin', 2)
  if (x === undefined || y === undefined || z === undefined) return null

  return {
    origin: [x, y, z],
    angles: [
      component(entity, 'angles', 0, 0)!,
      component(entity, 'angles', 1, 0)!,
      component(entity, 'angles', 2, 0)!
    ]
  }
}

const clampFraction = (fraction: number) => Math.min(1, Math.max(0, fraction))

export const interpolateAngle = (from: number, to: number, fraction: number) => {
  const amount = clampFraction(fraction)
  if (amount === 0) return from
  if (amount === 1) return to

  let difference = (to - from) % 360
  if (difference > 180) difference -= 360
  if (difference < -180) difference += 360
  return from + difference * amount
}

export const interpolateEntityTransform = (
  from: EntityTransform,
  to: EntityTransform,
  fraction: number
): EntityTransform => {
  const amount = clampFraction(fraction)
  return {
    origin: from.origin.map((value, axis) =>
      value + (to.origin[axis] - value) * amount
    ) as EntityTransform['origin'],
    angles: from.angles.map((value, axis) =>
      interpolateAngle(value, to.angles[axis], amount)
    ) as EntityTransform['angles']
  }
}

export const applyEntityTransform = (entity: any, transform: EntityTransform) => ({
  ...entity,
  'origin[0]': transform.origin[0],
  'origin[1]': transform.origin[1],
  'origin[2]': transform.origin[2],
  'angles[0]': transform.angles[0],
  'angles[1]': transform.angles[1],
  'angles[2]': transform.angles[2]
})
