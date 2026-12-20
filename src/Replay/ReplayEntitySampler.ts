import {
  interpolateEntityTransform,
  readEntityTransform,
  type EntityTransform
} from './EntityTransform.ts'
import type { ReplayFrameCursorResult } from './ReplayFrameCursor.ts'
import { SVC } from './ServiceMessages.ts'

const MAXIMUM_INTERPOLATED_DISTANCE = 64
const MAXIMUM_PLAYERS = 32

type ReplayEntityState = {
  entities: any[]
  maxPlayers: number
  feedFrame(frame: any, modelResources: any[], soundResources: any[], eventResources: any[]): void
}

type ReplayEntityMap = {
  resources: {
    models: any[]
    sounds: any[]
    events: any[]
  }
}

type ReplayEntityFrameSource = {
  read(): ReplayFrameCursorResult<any> | null
}

type TransformSnapshot = {
  time: number
  mapIndex: number
  transforms: Array<EntityTransform | undefined>
}

const capturePlayerTransforms = (entities: any[], maxPlayers: number) => {
  const transforms: Array<EntityTransform | undefined> = []
  for (let entityIndex = 1; entityIndex <= Math.min(MAXIMUM_PLAYERS, maxPlayers); entityIndex++) {
    transforms[entityIndex] = readEntityTransform(entities[entityIndex]) ?? undefined
  }
  return transforms
}

const hasEntitySnapshot = (frame: any) => frame.type < 2 && frame.data.some((message: any) =>
  message.type === SVC.PACKETENTITIES || message.type === SVC.DELTAPACKETENTITIES
)

const canInterpolate = (from: EntityTransform, to: EntityTransform) => Math.hypot(
  to.origin[0] - from.origin[0],
  to.origin[1] - from.origin[1],
  to.origin[2] - from.origin[2]
) <= MAXIMUM_INTERPOLATED_DISTANCE

export const interpolatePlayerTransforms = (
  from: TransformSnapshot,
  to: TransformSnapshot,
  time: number
) => {
  const duration = to.time - from.time
  const fraction = duration > 0 ? Math.min(1, Math.max(0, (time - from.time) / duration)) : 1
  const transforms: Array<EntityTransform | undefined> = []

  for (let entityIndex = 1; entityIndex <= MAXIMUM_PLAYERS; entityIndex++) {
    const previous = from.transforms[entityIndex]
    const next = to.transforms[entityIndex]
    if (previous && next && from.mapIndex === to.mapIndex && canInterpolate(previous, next)) {
      transforms[entityIndex] = interpolateEntityTransform(previous, next, fraction)
    } else {
      transforms[entityIndex] = fraction < 1 ? previous : next
    }
  }
  return transforms
}

export class ReplayEntitySampler {
  private maps: ReplayEntityMap[]
  private frames: ReplayEntityFrameSource
  private state: ReplayEntityState
  private previous: TransformSnapshot
  private next: TransformSnapshot | null = null

  constructor(
    maps: ReplayEntityMap[],
    frames: ReplayEntityFrameSource,
    state: ReplayEntityState,
    initialTime: number,
    initialMapIndex: number
  ) {
    this.maps = maps
    this.frames = frames
    this.state = state
    this.previous = {
      time: initialTime,
      mapIndex: initialMapIndex,
      transforms: capturePlayerTransforms(state.entities, state.maxPlayers)
    }
  }

  sample(time: number) {
    while (!this.next || this.next.time <= time) {
      if (this.next) {
        this.previous = this.next
        this.next = null
      }
      if (!this.readNextSnapshot()) return this.previous.transforms
    }

    return interpolatePlayerTransforms(this.previous, this.next, time)
  }

  private readNextSnapshot() {
    while (true) {
      const result = this.frames.read()
      if (!result) return false
      const resources = this.maps[result.mapIndex]?.resources
      if (!resources) return false
      this.state.feedFrame(result.frame, resources.models, resources.sounds, resources.events)
      if (!hasEntitySnapshot(result.frame)) continue

      this.next = {
        time: result.frame.time,
        mapIndex: result.mapIndex,
        transforms: capturePlayerTransforms(this.state.entities, this.state.maxPlayers)
      }
      return true
    }
  }
}
