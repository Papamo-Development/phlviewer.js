/**
 * Third-person player animation from HLTV entity state, following the CS
 * client: the upper body plays the networked sequence and frame, the legs play
 * the gait sequence at a rate set by ground speed, and the body turns toward
 * the direction of travel. Ported from the PlayerModelScene of
 * aportner/hlviewer.js (MIT).
 */

export type GaitState = {
  sequence: number
  frame: number
  yaw: number
  hasYaw: boolean
  lastOrigin: [number, number]
  secondsSinceMovement: number
  velocity: [number, number]
}

export type GaitSequenceInfo = {
  frameCount: number
  fps: number
  /** Distance the sequence covers per loop along x, in units. */
  linearMovementX: number
}

export type PlayerPose = {
  sequence: number
  frame: number
  gaitSequence: number
  gaitFrame: number
  /** Studio blend controllers, 0-255: [yaw, pitch]. */
  blend: [number, number]
  /** Model yaw in degrees. */
  bodyYaw: number
}

export const normalizeAngle = (angle: number): number => {
  let result = angle % 360
  if (result > 180) result -= 360
  if (result < -180) result += 360
  return result
}

export const createGaitState = (origin: [number, number, number], yaw: number): GaitState => ({
  sequence: 0,
  frame: 0,
  yaw,
  hasYaw: false,
  lastOrigin: [origin[0], origin[1]],
  secondsSinceMovement: 0,
  velocity: [0, 0]
})

const finite = (value: unknown): value is number => Number.isFinite(value)

/** Where the player sequence lists of CS 1.3 and CS 1.6 part: 1.6 put its sixteen shield sequences here. */
const FIRST_SHIFTED_SEQUENCE = 83

/**
 * The index in a model of the sequence a demo names. A demo recorded before
 * CS 1.6 numbers the flinch and death sequences from 83, where a CS 1.6
 * player model has its shield sequences; drawn unshifted, a dying player
 * crouches behind a shield that is not there. `labels` are the model's
 * sequence labels; a model that itself has the old layout needs no shift.
 */
export const modelSequenceIndex = (
  sequence: number,
  labels: readonly string[],
  legacyDemo: boolean
): number => {
  if (!legacyDemo || !(sequence >= FIRST_SHIFTED_SEQUENCE)) return sequence
  const flinch = labels.indexOf('gut_flinch')
  return flinch > FIRST_SHIFTED_SEQUENCE ? sequence + flinch - FIRST_SHIFTED_SEQUENCE : sequence
}

/** Advances `state` by `dt` seconds and returns the pose to draw. */
export const advancePlayerPose = (
  state: GaitState,
  entity: Record<string, number>,
  origin: [number, number, number],
  viewYaw: number,
  networkPitch: number,
  dt: number,
  sequenceFrameCount: number,
  gait: GaitSequenceInfo | undefined
): PlayerPose => {
  const sequence = finite(entity.sequence) ? entity.sequence : 1
  const frame = finite(entity.frame) ? (entity.frame / 256) * Math.max(sequenceFrameCount - 1, 0) : 0
  const gaitSequence = finite(entity.gaitsequence) ? entity.gaitsequence : 0

  state.secondsSinceMovement += dt
  const dx = origin[0] - state.lastOrigin[0]
  const dy = origin[1] - state.lastOrigin[1]
  const distance = Math.hypot(dx, dy)
  if (distance > 64) {
    // A teleport or respawn: start over instead of inventing a sprint.
    state.lastOrigin = [origin[0], origin[1]]
    state.velocity = [0, 0]
    state.secondsSinceMovement = 0
  } else if (distance > 0.001) {
    // A still picture advances no time (dt 0), so never divide by it.
    const sampleTime = Math.max(state.secondsSinceMovement, dt, 0.001)
    state.lastOrigin = [origin[0], origin[1]]
    state.velocity = [dx / sampleTime, dy / sampleTime]
    state.secondsSinceMovement = 0
  } else if (state.secondsSinceMovement > 0.12) {
    state.velocity = [0, 0]
  }

  // HLTV demos usually omit velocity, so it is rebuilt from origin updates.
  const hasVelocity = finite(entity['velocity[0]']) && finite(entity['velocity[1]'])
  const vx = hasVelocity ? entity['velocity[0]'] : state.velocity[0]
  const vy = hasVelocity ? entity['velocity[1]'] : state.velocity[1]
  const speed = Math.hypot(vx, vy)
  if (speed >= 5) {
    state.yaw = (Math.atan2(vy, vx) * 180) / Math.PI
    state.hasYaw = true
  } else if (!state.hasYaw) {
    state.yaw = viewYaw
    state.hasYaw = true
  } else if (dt > 0) {
    state.yaw += normalizeAngle(viewYaw - state.yaw) * (dt < 0.25 ? dt * 4 : Math.min(dt, 1))
  }

  let movement = speed
  let relativeYaw = normalizeAngle(viewYaw - state.yaw)
  // Walking backwards: face the view and play the gait in reverse.
  if (speed >= 5 && relativeYaw > 120) {
    state.yaw -= 180
    movement = -movement
    relativeYaw -= 180
  } else if (speed >= 5 && relativeYaw < -120) {
    state.yaw += 180
    movement = -movement
    relativeYaw += 180
  }
  state.yaw = normalizeAngle(state.yaw)

  if (state.sequence !== gaitSequence) {
    state.sequence = gaitSequence
    state.frame = 0
  } else if (gait && dt > 0) {
    const loopDistance = Math.abs(gait.linearMovementX)
    state.frame +=
      loopDistance > 0.001 ? ((movement * dt) / loopDistance) * gait.frameCount : gait.fps * dt
    const frames = Math.max(gait.frameCount, 1)
    state.frame = ((state.frame % frames) + frames) % frames
  }

  const yawBlend = finite(entity['blending[0]'])
    ? entity['blending[0]']
    : 255 - Math.min(Math.max((relativeYaw / 90) * 128 + 127, 0), 255)
  const pitch = networkPitch * 3
  const pitchBlend = finite(entity['blending[1]'])
    ? entity['blending[1]']
    : Math.min(Math.max((45 - pitch) * (255 / 90), 0), 255)

  return {
    sequence,
    frame,
    gaitSequence,
    gaitFrame: state.frame,
    blend: [yawBlend, pitchBlend],
    bodyYaw: state.yaw
  }
}
