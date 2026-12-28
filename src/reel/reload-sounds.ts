// A recording has no reload sounds. The game's client makes them itself: the
// player's own from the sound events in the first-person reload animation, and
// one quiet sound when somebody nearby reloads, on a message the server sends
// to players only. Both are rebuilt here from the bodies' reload animations.

type SoundSequence = {
  label: string
  fps: number
  frameCount: number
  events: { event: number; frame: number; options: string }[]
}

/** First-person reload animations. Shotguns load shell by shell; theirs starts with `start_reload`. */
export const RELOAD_SEQUENCES = [/^reload$/i, /^reload/i, /^start_reload$/i]
/** Whether a player model's sequence is a reload, such as `crouch_reload_ak47`. */
export const isBodyReload = (label: string | undefined): boolean => /(^|_)reload/i.test(label ?? '')

/** The studio event that plays the sound named in its options. */
const SOUND_EVENT = 5004
/** The game's MAX_DIST_RELOAD_SOUND: how far away a reload is heard. */
const NEARBY_DISTANCE = 512
const NEARBY_SOUND = 'weapons/generic_reload.wav'
/** Seconds from one shell to the next in the M3, the only gun with a sound in its shell animation. */
const SHELL_INTERVAL = 0.45
const SHELL_START = 0.55

/** Seconds the longest reload takes (the M249's 4.7): how far back one can still be heard. */
export const RELOAD_LEAD = 5

/** What the tracker needs of a player at one moment. */
export type ReloadingPlayer = {
  entityIndex: number
  alive: boolean
  modelPath: string | null
  weaponModel: string | null
  sequence: number
  origin: readonly number[]
}

/** One player holding one weapon, with the body animations started meanwhile. */
export type WeaponHold = {
  entityIndex: number
  modelPath: string
  weaponModel: string
  /** Heard as the player's own rather than from nearby. */
  own: boolean
  shots: number[]
  /** `volume` is how loud a reload starting here is to somebody nearby. */
  bodies: { time: number; sequence: number; started: boolean; volume: number }[]
  until: number
}

export type ReloadSound = { time: number; name: string; volume: number }

/** Follows every player's weapon and body animation through a stretch of the match. */
export class ReloadTracker {
  readonly holds: WeaponHold[] = []
  private readonly open = new Map<number, WeaponHold>()
  private readonly sequences = new Map<number, number>()

  add(time: number, players: readonly ReloadingPlayer[], shooters: readonly number[], listener: number): void {
    const ear = players.find((player) => player.entityIndex === listener)?.origin
    const seen = new Set<number>()
    for (const player of players) {
      const { entityIndex, sequence } = player
      if (!player.alive || !player.modelPath) continue
      seen.add(entityIndex)
      const own = entityIndex === listener
      let hold = this.open.get(entityIndex)
      // Some plugins clear a live player's weapon model for a moment.
      const weaponModel = player.weaponModel ?? hold?.weaponModel
      if (!weaponModel) continue
      const previous = this.sequences.get(entityIndex)
      this.sequences.set(entityIndex, sequence)
      const changed = !hold || hold.weaponModel !== weaponModel || hold.own !== own || hold.modelPath !== player.modelPath
      if (!hold || changed) {
        hold = { entityIndex, modelPath: player.modelPath, weaponModel, own, shots: [], bodies: [], until: time }
        this.open.set(entityIndex, hold)
        this.holds.push(hold)
      }
      hold.until = time
      if (shooters.includes(entityIndex)) hold.shots.push(time)
      if (!changed && previous === sequence) continue
      const distance = ear ? Math.hypot(...player.origin.map((value, axis) => value - ear[axis])) : Infinity
      hold.bodies.push({
        time,
        sequence,
        // An animation already running when it came into view began at an unknown time.
        started: previous !== undefined && previous !== sequence,
        volume: Math.max(0, 1 - distance / NEARBY_DISTANCE)
      })
    }
    for (const entityIndex of [...this.sequences.keys()]) {
      if (seen.has(entityIndex)) continue
      this.sequences.delete(entityIndex)
      this.open.delete(entityIndex)
    }
  }
}

const soundsOf = (sequence: SoundSequence | undefined, start: number): ReloadSound[] =>
  (sequence?.events ?? [])
    .filter((event) => event.event === SOUND_EVENT && event.options)
    .map((event) => ({
      time: start + event.frame / Math.max(sequence!.fps, 1),
      name: event.options.replace(/\\/g, '/').replace(/^[*/]+/, '').toLowerCase(),
      volume: 1
    }))

/** The sounds of one own reload, before anything cuts it short. */
const ownReload = (view: readonly SoundSequence[], start: number, bodyEnd: number): ReloadSound[] => {
  const named = (pattern: RegExp) => view.find((sequence) => pattern.test(sequence.label))
  const reload = RELOAD_SEQUENCES.map(named).find(Boolean)
  const sounds = soundsOf(reload, start)
  if (reload?.label.toLowerCase() !== 'start_reload') return sounds
  // The recording does not say how many shells went in: load them for as long
  // as the body moves. The XM1014's shells have no sound here, as the server
  // sends those itself.
  let time = start + SHELL_START
  for (; time < bodyEnd; time += SHELL_INTERVAL) sounds.push(...soundsOf(named(/^insert/i), time))
  sounds.push(...soundsOf(named(/^after_reload/i), time))
  return sounds
}

/**
 * The reload sounds heard while a player held a weapon. `bodyLabel` names a
 * body sequence; `view` is the weapon's first-person model's sequences, needed
 * for the listener's own reloads only.
 */
export const reloadSounds = (
  hold: WeaponHold,
  bodyLabel: (sequence: number) => string | undefined,
  view: readonly SoundSequence[] | null
): ReloadSound[] => {
  const sounds: ReloadSound[] = []
  let reloading = false
  hold.bodies.forEach((body, index) => {
    const label = bodyLabel(body.sequence)
    const was = reloading
    reloading = isBodyReload(label)
    // Crouching mid-reload switches to another reload animation of the same reload.
    if (!reloading || was || !body.started) return
    if (!hold.own) {
      // The game sends no such message for shotguns.
      if (body.volume > 0 && !/shotgun/i.test(label ?? '')) sounds.push({ time: body.time, name: NEARBY_SOUND, volume: body.volume })
      return
    }
    if (!view) return
    const next = hold.bodies.slice(index + 1).find((later) => !isBodyReload(bodyLabel(later.sequence)))
    // A shot, another weapon or death ends the animation and what it would still play.
    const cut = Math.min(hold.until, hold.shots.find((shot) => shot > body.time) ?? Infinity)
    sounds.push(...ownReload(view, body.time, next?.time ?? hold.until).filter((sound) => sound.time <= cut))
  })
  return sounds
}
