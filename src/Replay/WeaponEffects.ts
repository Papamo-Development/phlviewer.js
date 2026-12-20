export type BrassSpawn = {
  modelName: string
  position: [number, number, number]
  velocity: [number, number, number]
  yaw: number
  seed: number
}
import { getSpectatorEyeHeight } from '../PlayerView.ts'
import { shellModelForWeapon } from './WeaponPlayback.ts'

export type Vector3 = [number, number, number]

export type WeaponShot = {
  source: Vector3
  direction: Vector3
  shooterIndex: number
  tick: number
}

type WeaponEvent = {
  index: number
  tick?: number
  packetIndex?: number
  delta?: Record<string, any>
}

type WeaponEntity = Record<string, any>

const toRadians = (degrees: number) => degrees * Math.PI / 180

// GoldSrc packs a player's view pitch as -(viewPitch / 3).
const playerViewPitch = (networkPitch: number) => toRadians(networkPitch * -3)

const angleVectors = (pitch: number, yaw: number) => ({
  forward: [
    Math.cos(pitch) * Math.cos(yaw),
    Math.cos(pitch) * Math.sin(yaw),
    -Math.sin(pitch)
  ] as Vector3,
  right: [Math.sin(yaw), -Math.cos(yaw), 0] as Vector3,
  up: [
    Math.sin(pitch) * Math.cos(yaw),
    Math.sin(pitch) * Math.sin(yaw),
    Math.cos(pitch)
  ] as Vector3
})

export const resolveWeaponEventEntityIndex = (event: WeaponEvent, entities: any[]): number | null => {
  const explicitEntityIndex = event.delta?.entindex
  if (Number.isFinite(explicitEntityIndex) && explicitEntityIndex > 0) return explicitEntityIndex
  if (!Number.isFinite(event.packetIndex) || event.packetIndex! < 0) return null

  // svc_event stores an index into the compact packet_entities array, whose
  // entries retain entity-number order in the active replay state.
  const packetEntities: number[] = []
  entities.forEach((entity, entityIndex) => {
    if (entity) packetEntities.push(entityIndex)
  })
  return packetEntities[event.packetIndex!] ?? null
}

export const weaponEventSeed = (event: WeaponEvent, currentTick: number, entityIndex: number) =>
  (((event.tick ?? currentTick) + 1) * 1103515245 + entityIndex * 12345 + event.index) >>> 0

export const weaponEventOrigin = (event: WeaponEvent, entity: WeaponEntity): Vector3 | null => {
  const delta = event.delta ?? {}
  const position: Vector3 = [
    Number.isFinite(delta['origin[0]']) ? delta['origin[0]'] : entity['origin[0]'],
    Number.isFinite(delta['origin[1]']) ? delta['origin[1]'] : entity['origin[1]'],
    Number.isFinite(delta['origin[2]']) ? delta['origin[2]'] : entity['origin[2]']
  ]
  return position.every(Number.isFinite) ? position : null
}

export const buildWeaponMuzzleEffects = (
  event: WeaponEvent,
  weapon: string,
  entityIndex: number,
  entity: WeaponEntity,
  currentTick: number
): { muzzlePosition: Vector3, brass: BrassSpawn } | null => {
  const x = entity['origin[0]']
  const y = entity['origin[1]']
  const z = entity['origin[2]']
  if (![x, y, z].every(Number.isFinite)) return null

  const yaw = toRadians(entity['angles[1]'] ?? 0)
  const pitch = playerViewPitch(entity['angles[0]'] ?? 0)
  const horizontal = Math.cos(pitch) * 28
  const muzzlePosition: Vector3 = [
    x + Math.cos(yaw) * horizontal,
    y + Math.sin(yaw) * horizontal,
    z + 28 - Math.sin(pitch) * 28
  ]
  const { forward, right, up } = angleVectors(pitch, yaw)

  let randomState = ((currentTick + 1) * 1103515245 + entityIndex * 12345 + event.index) | 0
  const random = () => {
    randomState ^= randomState << 13
    randomState ^= randomState >>> 17
    randomState ^= randomState << 5
    return (randomState >>> 0) / 0x100000000
  }
  const rightSpeed = 50 + random() * 20
  const upSpeed = 100 + random() * 50
  const playerVelocity: Vector3 = [
    entity['velocity[0]'] ?? 0,
    entity['velocity[1]'] ?? 0,
    entity['velocity[2]'] ?? 0
  ]

  return {
    muzzlePosition,
    brass: {
      modelName: shellModelForWeapon(weapon),
      position: [
        x + forward[0] * 20 - up[0] * 12 + right[0] * 4,
        y + forward[1] * 20 - up[1] * 12 + right[1] * 4,
        z + 28 + forward[2] * 20 - up[2] * 12 + right[2] * 4
      ],
      velocity: [
        playerVelocity[0] + right[0] * rightSpeed + up[0] * upSpeed + forward[0] * 25,
        playerVelocity[1] + right[1] * rightSpeed + up[1] * upSpeed + forward[1] * 25,
        playerVelocity[2] + right[2] * rightSpeed + up[2] * upSpeed + forward[2] * 25
      ],
      yaw: entity['angles[1]'] ?? 0,
      seed: randomState
    }
  }
}

export const buildWeaponShot = (
  event: WeaponEvent,
  entityIndex: number,
  entity: WeaponEntity,
  followedEntityIndex: number | null,
  currentTick: number
): WeaponShot | null => {
  const source = weaponEventOrigin(event, entity)
  if (!source) return null

  const delta = event.delta ?? {}
  const useHull = delta.ducking ?? entity.usehull
  source[2] += entityIndex === followedEntityIndex
    ? getSpectatorEyeHeight(entity.solid, useHull)
    : useHull === 1 ? 12 : 28

  const hasEventAngles = Number.isFinite(delta['angles[0]']) && Number.isFinite(delta['angles[1]'])
  const pitch = hasEventAngles
    ? toRadians(delta['angles[0]'])
    : playerViewPitch(entity['angles[0]'] ?? 0)
  const yaw = toRadians(hasEventAngles ? delta['angles[1]'] : entity['angles[1]'] ?? 0)
  const { forward, right, up } = angleVectors(pitch, yaw)
  const spreadX = Number.isFinite(delta.fparam1) ? delta.fparam1 : 0
  const spreadY = Number.isFinite(delta.fparam2) ? delta.fparam2 : 0

  return {
    source,
    direction: [
      forward[0] + right[0] * spreadX + up[0] * spreadY,
      forward[1] + right[1] * spreadX + up[1] * spreadY,
      forward[2] + right[2] * spreadX + up[2] * spreadY
    ],
    shooterIndex: entityIndex,
    tick: Number.isFinite(event.tick) ? event.tick! : currentTick
  }
}

export const rayHitsPlayer = (
  origin: number[],
  direction: number[],
  maximumDistance: number,
  shooterIndex: number,
  entities: any[]
): number | null => {
  const directionLength = Math.hypot(direction[0], direction[1], direction[2]) || 1
  const ray = direction.map((component) => component / directionLength)
  let hitEntityIndex: number | null = null
  let hitDistance = maximumDistance

  for (let entityIndex = 1; entityIndex <= 32; entityIndex++) {
    if (entityIndex === shooterIndex) continue
    const entity = entities[entityIndex]
    if (!entity || (entity.effects & 128) !== 0) continue
    const x = entity['origin[0]']
    const y = entity['origin[1]']
    const z = entity['origin[2]']
    if (![x, y, z].every(Number.isFinite)) continue

    const mins = [x - 16, y - 16, z]
    const maxs = [x + 16, y + 16, z + (entity.usehull === 1 ? 36 : 72)]
    let near = 0
    let far = hitDistance
    for (let axis = 0; axis < 3; axis++) {
      if (Math.abs(ray[axis]) < 0.000001) {
        if (origin[axis] < mins[axis] || origin[axis] > maxs[axis]) {
          near = far + 1
          break
        }
        continue
      }
      let first = (mins[axis] - origin[axis]) / ray[axis]
      let second = (maxs[axis] - origin[axis]) / ray[axis]
      if (first > second) [first, second] = [second, first]
      near = Math.max(near, first)
      far = Math.min(far, second)
      if (near > far) break
    }
    if (near <= far && far >= 0 && near < hitDistance) {
      hitDistance = near
      hitEntityIndex = entityIndex
    }
  }

  return hitEntityIndex
}
