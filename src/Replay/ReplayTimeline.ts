const MINIMUM_SPEED = 0.25
const MAXIMUM_SPEED = 4

export type ReplayChunkPosition = {
  mapIndex: number
  chunkIndex: number
}

export class ReplayTimeline {
  currentMap = 0
  currentChunk = 0
  currentTime = 0
  currentTick = 0
  isPlaying = false
  isPaused = false
  speed = 1

  reset() {
    this.currentMap = 0
    this.currentChunk = 0
    this.currentTime = 0
    this.currentTick = 0
    this.isPlaying = false
    this.isPaused = false
    this.speed = 1
  }

  play() {
    if (!this.isPlaying) {
      this.isPlaying = true
    } else if (this.isPaused) {
      this.isPaused = false
    }
  }

  pause() {
    if (this.isPlaying) this.isPaused = true
  }

  speedUp() {
    this.speed = Math.min(this.speed * 2, MAXIMUM_SPEED)
  }

  speedDown() {
    this.speed = Math.max(this.speed / 2, MINIMUM_SPEED)
  }

  clampSeekTime(replayLength: number, value: number) {
    return Math.max(0, Math.min(replayLength, value))
  }

  timeAtPercent(replayLength: number, value: number) {
    return (Math.max(0, Math.min(value, 100)) / 100) * replayLength
  }

  nextFrameTime(dt: number) {
    return this.currentTime + dt * this.speed
  }

  renderTime(accumulatorSeconds: number) {
    const lead = this.isPlaying && !this.isPaused
      ? Math.max(0, accumulatorSeconds) * this.speed
      : 0
    return this.currentTime + lead
  }

  setPosition(position: ReplayChunkPosition, time: number) {
    this.currentMap = position.mapIndex
    this.currentChunk = position.chunkIndex
    this.currentTime = time
  }
}

export const nextReplayChunkPosition = (
  maps: Array<{ chunks: unknown[] }>,
  current: ReplayChunkPosition
): ReplayChunkPosition | null => {
  const map = maps[current.mapIndex]
  if (current.chunkIndex + 1 < map.chunks.length) {
    return { mapIndex: current.mapIndex, chunkIndex: current.chunkIndex + 1 }
  }
  if (current.mapIndex + 1 < maps.length) {
    return { mapIndex: current.mapIndex + 1, chunkIndex: 0 }
  }
  return null
}
