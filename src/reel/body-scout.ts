/**
 * Reads the recording a little ahead of the picture and reports each player's
 * coming body animations. The game shows some things before the recording says
 * why: a grenade's pin is pulled before the body throws, and only the throw is
 * recorded. Knowing a throw is coming lets the viewer pull the pin in time.
 */
export type ComingBodySequence = {
  time: number
  entityIndex: number
  /** The body's `sequence` number in the player's own model. */
  sequence: number
}

/** Longer than any pin pull, so its start is known before it is due. */
export const SCOUT_SECONDS = 1.5

type ScoutState = {
  entities: any[]
  maxPlayers: number
  feedFrame(frame: any, models: any[], sounds: any[], events: any[]): void
}
type ScoutFrame = { mapIndex: number; frame: any }
type ScoutMap = { resources: { models: any[]; sounds: any[]; events: any[] } }

export class BodyScout {
  private readonly sequences: number[] = []
  private coming: ComingBodySequence[] = []
  private held: ScoutFrame | null = null
  private ended = false

  /**
   * `state` must be the scout's own copy, at the moment the picture starts
   * from; `read` gives the frames after it, or null at the recording's end.
   */
  constructor(
    private readonly state: ScoutState,
    private readonly maps: ScoutMap[],
    private readonly read: () => ScoutFrame | null
  ) {
    this.note(-Infinity)
    this.coming = []
  }

  private note(time: number): void {
    for (let index = 1; index <= this.state.maxPlayers; index++) {
      const sequence = Number(this.state.entities[index]?.sequence)
      if (!Number.isFinite(sequence) || sequence === this.sequences[index]) continue
      this.sequences[index] = sequence
      this.coming.push({ time, entityIndex: index, sequence })
    }
  }

  /** The body animations that start after `time`, within the scout's reach. */
  ahead(time: number): ComingBodySequence[] {
    while (!this.ended) {
      let next: ScoutFrame | null
      try {
        next = this.held ?? this.read()
      } catch {
        // A recording cut short: there is nothing more to learn.
        this.ended = true
        break
      }
      // A live recording has no more yet; ask again on the next sample.
      if (!next) break
      if (next.frame.time > time + SCOUT_SECONDS) {
        this.held = next
        break
      }
      this.held = null
      const resources = this.maps[next.mapIndex]?.resources
      if (!resources) continue
      try {
        this.state.feedFrame(next.frame, resources.models, resources.sounds, resources.events)
      } catch {
        this.ended = true
        break
      }
      this.note(next.frame.time)
    }
    this.coming = this.coming.filter((change) => change.time > time)
    return this.coming
  }
}
