import type { HighlightReel } from './highlight-reel.ts'

/** Seconds of match sound mixed at a time while playing the whole match. */
const MATCH_AUDIO_CHUNK = 15

export type ReelPosition = { mode: 'reel' | 'match'; time: number }
export type ReelSection = { start: number; end: number }

export type ReelPlayerState = {
  playing: boolean
  /** Playing, but stopped at the end of what a live match has delivered so far. */
  waiting: boolean
  position: ReelPosition
  /** Length of what is playing: the reel, or the whole match. */
  length: number
  /** Demo time of the frame shown, for the timeline marker. */
  demoTime: number
  volume: number
  section: ReelSection | null
}

/**
 * Plays a highlight reel or the whole match with sound, without any controls
 * of its own. Pages draw their buttons and call it; `onChange` reports state.
 * The audio clock paces the picture, so sound and image stay together.
 */
export class ReelPlayer {
  private playingNow = false
  /** Playing, but stopped at the end of what a live match has delivered so far. */
  private waitingNow = false
  private position: ReelPosition = { mode: 'reel', time: 0 }
  private volumeLevel = 1
  private marked: ReelSection | null = null
  private audioContext: AudioContext | null = null
  private masterGain: GainNode | null = null
  private audioSources: AudioBufferSourceNode[] = []
  /** Bumped on every start and stop, so a stale animation loop ends itself. */
  private run = 0
  private disposed = false

  constructor(
    readonly reel: HighlightReel,
    private readonly onChange: (state: ReelPlayerState) => void = () => {}
  ) {
    // Without highlights there is only the whole match to play.
    if (!reel.clips.length) this.position.mode = 'match'
  }

  get state(): ReelPlayerState {
    const demoTime =
      this.position.mode === 'reel' ? this.reel.locate(this.position.time).demoTime : this.position.time
    return {
      playing: this.playingNow,
      waiting: this.waitingNow,
      position: { ...this.position },
      length: this.length(),
      demoTime,
      volume: this.volumeLevel,
      section: this.marked
    }
  }

  private length(): number {
    return this.position.mode === 'reel' ? this.reel.duration : this.reel.matchLength
  }

  private emit(): void {
    if (!this.disposed) this.onChange(this.state)
  }

  /** Draws the frame at the current position without playing. */
  async draw(): Promise<void> {
    if (this.position.mode === 'reel') await this.reel.drawAt(this.position.time)
    else await this.reel.drawDemoTime(this.position.time)
    this.emit()
  }

  private stopAudio(): void {
    for (const source of this.audioSources) source.stop()
    this.audioSources = []
  }

  pause(): void {
    this.waitingNow = false
    this.run++
    this.stopAudio()
    this.playingNow = false
    this.emit()
  }

  /** Plays `buffer` so that its time `offset` is heard at context time `at`. */
  private schedule(context: AudioContext, buffer: AudioBuffer | null, at: number, offset = 0): void {
    if (!buffer || !this.masterGain) return
    const lateBy = Math.max(0, context.currentTime - at)
    if (offset + lateBy >= buffer.duration) return
    const source = context.createBufferSource()
    source.buffer = buffer
    source.connect(this.masterGain)
    source.start(Math.max(at, context.currentTime), offset + lateBy)
    this.audioSources.push(source)
  }

  async play(): Promise<void> {
    if (this.disposed) return
    const reel = this.reel
    const token = ++this.run
    this.playingNow = true
    this.emit()
    this.audioContext ??= new AudioContext()
    if (!this.masterGain) {
      this.masterGain = this.audioContext.createGain()
      this.masterGain.connect(this.audioContext.destination)
    }
    this.masterGain.gain.value = this.volumeLevel
    const context = this.audioContext
    await context.resume()
    const position = this.position
    this.waitingNow = false
    if (position.time >= this.length() - 0.05) {
      // A live match has nothing to wrap round to: wait there for more of it.
      if (position.mode === 'match' && reel.live) return this.waitAtEnd(token)
      position.time = 0
    }
    const section = this.marked
    // At the end of a marked section, Play runs the section again.
    if (position.mode === 'match' && section && Math.abs(position.time - section.end) < 0.05)
      position.time = section.start
    const from = position.time
    // Playback that starts before a marked section's end pauses on reaching it.
    const pauseAt = position.mode === 'match' && section && from < section.end ? section.end : Infinity

    if (position.mode === 'reel') {
      const sound = await reel.audio()
      if (token !== this.run) return
      const startedAt = context.currentTime + 0.05
      this.schedule(context, sound, startedAt, from)
      const tick = async () => {
        if (token !== this.run) return
        const time = from + Math.max(0, context.currentTime - startedAt)
        if (time >= reel.duration) {
          position.time = reel.duration
          return this.pause()
        }
        position.time = time
        await reel.drawAt(time)
        this.emit()
        requestAnimationFrame(() => void tick())
      }
      return void tick()
    }

    // The whole match. Sound is mixed in short stretches, each fetched while
    // the one before plays.
    // Read on every frame: a live match keeps getting longer.
    const matchEnd = (): number => reel.matchLength
    const end = matchEnd()
    const firstSound = await reel.audioRange(from, Math.min(end, from + MATCH_AUDIO_CHUNK))
    if (token !== this.run) return
    const startedAt = context.currentTime + 0.05
    this.schedule(context, firstSound, startedAt)
    let nextChunk = 1
    let fetching = false
    const tick = async () => {
      if (token !== this.run) return
      const time = from + Math.max(0, context.currentTime - startedAt)
      const end = matchEnd()
      if (time >= end && pauseAt > end && reel.live) return this.waitAtEnd(token)
      if (time >= Math.min(end, pauseAt)) {
        position.time = Math.min(end, pauseAt)
        this.pause()
        await reel.drawDemoTime(position.time)
        return this.emit()
      }
      position.time = time
      const chunkStart = from + nextChunk * MATCH_AUDIO_CHUNK
      if (!fetching && chunkStart < end && time > chunkStart - MATCH_AUDIO_CHUNK / 2) {
        fetching = true
        const chunk = nextChunk++
        void reel.audioRange(chunkStart, Math.min(end, chunkStart + MATCH_AUDIO_CHUNK)).then((sound) => {
          fetching = false
          if (token === this.run) this.schedule(context, sound, startedAt + chunk * MATCH_AUDIO_CHUNK)
        })
      }
      await reel.drawDemoTime(time)
      this.emit()
      requestAnimationFrame(() => void tick())
    }
    void tick()
  }

  /** Stops the clock at the end of what has arrived, still counted as playing. */
  private async waitAtEnd(token: number): Promise<void> {
    if (token !== this.run) return
    this.run++
    this.stopAudio()
    this.position.time = this.reel.matchLength
    this.waitingNow = true
    await this.reel.drawDemoTime(this.position.time)
    this.emit()
  }

  /** Call after a live reel was refreshed: playback that was waiting for more goes on. */
  grew(): void {
    if (this.waitingNow) void this.play()
    else this.emit()
  }

  toggle(): void {
    if (this.playingNow) this.pause()
    else void this.play()
  }

  /** Moves to `time` in the current mode; keeps playing if it was playing. */
  seek(time: number): void {
    const wasPlaying = this.playingNow
    this.pause()
    this.position.time = Math.min(Math.max(time, 0), this.length())
    if (wasPlaying) void this.play()
    else void this.draw()
  }

  /** Jumps into the whole match at a demo time, as a timeline click does. */
  seekMatch(demoTime: number): void {
    this.position.mode = 'match'
    this.seek(demoTime)
  }

  /** Back to the highlight reel from its start, playing. */
  playHighlights(): void {
    if (!this.reel.clips.length) return
    this.pause()
    this.position = { mode: 'reel', time: 0 }
    void this.play()
  }

  setVolume(volume: number): void {
    this.volumeLevel = Math.round(Math.min(1, Math.max(0, volume)) * 10) / 10
    if (this.masterGain) this.masterGain.gain.value = this.volumeLevel
    this.emit()
  }

  /** Marks a stretch of the match for export, showing its first frame paused; null clears it. */
  setSection(section: ReelSection | null): void {
    this.marked = section
    if (section) this.seekMatch(section.start)
    else this.emit()
  }

  /** Exports the marked section, or the highlights when none is marked. */
  exportMp4(onProgress: (fraction: number) => void, signal?: AbortSignal): Promise<Blob> {
    this.pause()
    return this.reel.exportMp4(60, onProgress, signal, this.marked ?? undefined)
  }

  dispose(): void {
    this.pause()
    this.disposed = true
    void this.audioContext?.close()
    this.audioContext = null
    this.masterGain = null
  }
}
