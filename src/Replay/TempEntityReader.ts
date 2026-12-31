export type Vector3 = [number, number, number]

export const TempEntityType = {
  BeamPoints: 0,
  BeamEntityPoint: 1,
  Gunshot: 2,
  Explosion: 3,
  TarExplosion: 4,
  Smoke: 5,
  Tracer: 6,
  Lightning: 7,
  BeamEntities: 8,
  Sparks: 9,
  LavaSplash: 10,
  Teleport: 11,
  Explosion2: 12,
  BspDecal: 13,
  Implosion: 14,
  SpriteTrail: 15,
  Sprite: 17,
  BeamSprite: 18,
  BeamTorus: 19,
  BeamDisk: 20,
  BeamCylinder: 21,
  BeamFollow: 22,
  GlowSprite: 23,
  BeamRing: 24,
  StreakSplash: 25,
  DynamicLight: 27,
  EntityLight: 28,
  TextMessage: 29,
  Line: 30,
  Box: 31,
  KillBeam: 99,
  LargeFunnel: 100,
  BloodStream: 101,
  ShowLine: 102,
  Blood: 103,
  Decal: 104,
  Fizz: 105,
  Model: 106,
  ExplodeModel: 107,
  BreakModel: 108,
  GunshotDecal: 109,
  SpriteSpray: 110,
  ArmorRicochet: 111,
  PlayerDecal: 112,
  Bubbles: 113,
  BubbleTrail: 114,
  BloodSprite: 115,
  WorldDecal: 116,
  WorldDecalHigh: 117,
  DecalHigh: 118,
  Projectile: 119,
  Spray: 120,
  PlayerSprites: 121,
  ParticleBurst: 122,
  FireField: 123,
  PlayerAttachment: 124,
  KillPlayerAttachments: 125,
  MultiGunshot: 126,
  UserTracer: 127
} as const

export type TempEntityType = typeof TempEntityType[keyof typeof TempEntityType]

export type TempEntityBinaryReader = {
  b: () => number
  ub: () => number
  s: () => number
  us: () => number
  skip: (offset: number) => void
  str: () => string
}

export type TempEntity = {
  type: TempEntityType
  position?: Vector3
  size?: Vector3
  velocity?: Vector3
  endPosition?: Vector3
  direction?: Vector3
  modelIndex?: number
  sprayModelIndex?: number
  dropModelIndex?: number
  entityIndex?: number
  decalIndex?: number
  scale?: number
  frameRate?: number
  flags?: number
  life?: number
  brightness?: number
  color?: number
  amount?: number
  count?: number
  radius?: number
  speed?: number
  randomVelocity?: number
  randomization?: number
  channel?: number
  x?: number
  y?: number
  effect?: number
  textColor?: [number, number, number, number]
  effectColor?: [number, number, number, number]
  fadeInTime?: number
  fadeOutTime?: number
  holdTime?: number
  effectTime?: number
  message?: string
}

const fixedPayloadLengths: Partial<Record<TempEntityType, number>> = {
  [TempEntityType.BeamPoints]: 24,
  [TempEntityType.BeamEntityPoint]: 20,
  [TempEntityType.TarExplosion]: 6,
  [TempEntityType.Lightning]: 17,
  [TempEntityType.BeamEntities]: 16,
  [TempEntityType.LavaSplash]: 6,
  [TempEntityType.Teleport]: 6,
  [TempEntityType.Explosion2]: 8,
  [TempEntityType.Implosion]: 9,
  [TempEntityType.SpriteTrail]: 19,
  [TempEntityType.Sprite]: 10,
  [TempEntityType.BeamSprite]: 16,
  [TempEntityType.BeamTorus]: 24,
  [TempEntityType.BeamDisk]: 24,
  [TempEntityType.BeamCylinder]: 24,
  [TempEntityType.BeamFollow]: 10,
  [TempEntityType.BeamRing]: 16,
  [TempEntityType.DynamicLight]: 12,
  [TempEntityType.EntityLight]: 16,
  [TempEntityType.Line]: 17,
  [TempEntityType.Box]: 17,
  [TempEntityType.KillBeam]: 2,
  [TempEntityType.LargeFunnel]: 10,
  [TempEntityType.ShowLine]: 12,
  [TempEntityType.Blood]: 14,
  [TempEntityType.Fizz]: 5,
  [TempEntityType.Model]: 17,
  [TempEntityType.ExplodeModel]: 13,
  [TempEntityType.SpriteSpray]: 17,
  [TempEntityType.PlayerDecal]: 10,
  [TempEntityType.Bubbles]: 19,
  [TempEntityType.BubbleTrail]: 19,
  [TempEntityType.Projectile]: 16,
  [TempEntityType.Spray]: 18,
  [TempEntityType.PlayerSprites]: 5,
  [TempEntityType.ParticleBurst]: 10,
  [TempEntityType.PlayerAttachment]: 7,
  [TempEntityType.KillPlayerAttachments]: 1,
  [TempEntityType.MultiGunshot]: 18,
  [TempEntityType.UserTracer]: 15
}

const readPosition = (reader: TempEntityBinaryReader): Vector3 => [reader.s() / 8, reader.s() / 8, reader.s() / 8]

export const readTempEntity = (reader: TempEntityBinaryReader): TempEntity => {
  const type = reader.ub() as TempEntityType
  const data: TempEntity = { type }
  const fixedPayloadLength = fixedPayloadLengths[type]
  if (fixedPayloadLength !== undefined) {
    reader.skip(fixedPayloadLength)
    return data
  }

  switch (type) {
    case TempEntityType.Gunshot:
    case TempEntityType.Sparks:
      data.position = readPosition(reader)
      break
    case TempEntityType.Explosion:
      data.position = readPosition(reader)
      data.modelIndex = reader.us()
      data.scale = reader.ub() / 10
      data.frameRate = reader.ub()
      data.flags = reader.ub()
      break
    // coord[3], short radius, short sprite, byte count, byte flags, byte life (0.1 s).
    case TempEntityType.FireField:
      data.position = readPosition(reader)
      data.radius = reader.s()
      data.modelIndex = reader.us()
      data.count = reader.ub()
      data.flags = reader.ub()
      data.life = reader.ub() / 10
      break
    case TempEntityType.Smoke:
      data.position = readPosition(reader)
      data.modelIndex = reader.us()
      data.scale = reader.ub() / 10
      data.frameRate = reader.ub()
      break
    case TempEntityType.Tracer:
      data.position = readPosition(reader)
      data.endPosition = readPosition(reader)
      break
    case TempEntityType.BspDecal: {
      reader.skip(8)
      const entityIndex = reader.s()
      if (entityIndex) reader.skip(2)
      break
    }
    case TempEntityType.GlowSprite:
      data.position = readPosition(reader)
      data.modelIndex = reader.us()
      data.life = reader.ub() / 10
      data.scale = reader.ub() / 10
      data.brightness = reader.ub()
      break
    case TempEntityType.StreakSplash:
      data.position = readPosition(reader)
      data.direction = readPosition(reader)
      data.color = reader.ub()
      data.count = reader.s()
      data.speed = reader.s()
      data.randomVelocity = reader.s()
      break
    case TempEntityType.BreakModel:
      data.position = readPosition(reader)
      data.size = readPosition(reader)
      data.velocity = readPosition(reader)
      data.randomization = reader.ub()
      data.modelIndex = reader.us()
      data.count = reader.ub()
      data.life = reader.ub() / 10
      data.flags = reader.ub()
      break
    case TempEntityType.TextMessage:
      data.channel = reader.ub()
      data.x = reader.s()
      data.y = reader.s()
      data.effect = reader.ub()
      data.textColor = [reader.ub(), reader.ub(), reader.ub(), reader.ub()]
      data.effectColor = [reader.ub(), reader.ub(), reader.ub(), reader.ub()]
      // The times are unsigned: a long hold is not a negative one.
      data.fadeInTime = reader.us()
      data.fadeOutTime = reader.us()
      data.holdTime = reader.us()
      // Only the scan-out effect sends its extra time.
      if (data.effect === 2) data.effectTime = reader.us()
      data.message = reader.str()
      break
    case TempEntityType.BloodStream:
      data.position = readPosition(reader)
      data.direction = readPosition(reader)
      data.color = reader.ub()
      data.amount = reader.ub()
      break
    case TempEntityType.Decal:
      data.position = readPosition(reader)
      data.decalIndex = reader.ub()
      data.entityIndex = reader.s()
      break
    case TempEntityType.GunshotDecal:
      data.position = readPosition(reader)
      data.entityIndex = reader.s()
      data.decalIndex = reader.ub()
      break
    case TempEntityType.ArmorRicochet:
      data.position = readPosition(reader)
      data.scale = reader.ub() / 10
      break
    case TempEntityType.BloodSprite:
      data.position = readPosition(reader)
      data.sprayModelIndex = reader.us()
      data.dropModelIndex = reader.us()
      data.color = reader.ub()
      data.amount = reader.ub()
      break
    case TempEntityType.WorldDecal:
    case TempEntityType.WorldDecalHigh:
      data.position = readPosition(reader)
      data.decalIndex = reader.ub() + (type === TempEntityType.WorldDecalHigh ? 256 : 0)
      data.entityIndex = 0
      break
    case TempEntityType.DecalHigh:
      data.position = readPosition(reader)
      data.decalIndex = reader.ub() + 256
      data.entityIndex = reader.s()
      break
    default:
      throw new Error(`Unknown temp entity type: ${type}`)
  }

  return data
}
