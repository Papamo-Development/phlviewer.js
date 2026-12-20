import { nextReplayChunkPosition, type ReplayChunkPosition } from './ReplayTimeline.ts'

type ReplayFrameChunk = {
  data: Uint8Array | null
}

type ReplayFrameMap = {
  chunks: ReplayFrameChunk[]
}

export type ReplayFrameCursorPosition = ReplayChunkPosition & {
  offset: number
}

export type ReplayFrameCursorResult<Frame> = ReplayFrameCursorPosition & {
  frame: Frame
}

export type ReplayFrameReader = {
  length(): number
  tell(): number
  seek(offset: number): void
}

export class ReplayFrameCursor<Frame, FrameReader extends ReplayFrameReader> {
  private maps: ReplayFrameMap[]
  private createReader: (buffer: ArrayBuffer) => FrameReader
  private decodeFrame: (reader: FrameReader) => Frame
  private mapIndex = 0
  private chunkIndex = 0
  private reader: FrameReader | null = null

  constructor(
    maps: ReplayFrameMap[],
    createReader: (buffer: ArrayBuffer) => FrameReader,
    decodeFrame: (reader: FrameReader) => Frame
  ) {
    this.maps = maps
    this.createReader = createReader
    this.decodeFrame = decodeFrame
    this.reset()
  }

  getPosition(): ReplayFrameCursorPosition {
    return {
      mapIndex: this.mapIndex,
      chunkIndex: this.chunkIndex,
      offset: this.reader?.tell() ?? 0
    }
  }

  reset() {
    this.setPosition({ mapIndex: 0, chunkIndex: 0, offset: 0 })
  }

  seek(position: ReplayFrameCursorPosition) {
    const map = this.maps[position.mapIndex]
    const chunk = map?.chunks[position.chunkIndex]
    if (!map || !chunk) throw new RangeError('Replay frame cursor position is outside the replay')
    const length = chunk.data?.byteLength ?? 0
    if (!Number.isInteger(position.offset) || position.offset < 0 || position.offset > length) {
      throw new RangeError('Replay frame cursor offset is outside the chunk')
    }
    this.setPosition(position)
  }

  read(): ReplayFrameCursorResult<Frame> | null {
    if (!this.maps.length) return null
    while (!this.reader || this.reader.tell() >= this.reader.length()) {
      const next = nextReplayChunkPosition(this.maps, {
        mapIndex: this.mapIndex,
        chunkIndex: this.chunkIndex
      })
      if (!next) return null
      this.setPosition({ ...next, offset: 0 })
    }

    const position = this.getPosition()
    return {
      ...position,
      frame: this.decodeFrame(this.reader)
    }
  }

  peek(): ReplayFrameCursorResult<Frame> | null {
    const position = this.getPosition()
    try {
      return this.read()
    } finally {
      this.setPosition(position)
    }
  }

  private setPosition(position: ReplayFrameCursorPosition) {
    this.mapIndex = position.mapIndex
    this.chunkIndex = position.chunkIndex
    const data = this.maps[this.mapIndex]?.chunks[this.chunkIndex]?.data
    if (!data?.byteLength) {
      this.reader = null
      return
    }

    const buffer = data.byteOffset === 0 && data.byteLength === data.buffer.byteLength
      ? data.buffer as ArrayBuffer
      : data.slice().buffer as ArrayBuffer
    this.reader = this.createReader(buffer)
    this.reader.seek(position.offset)
  }
}
