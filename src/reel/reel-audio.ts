import type { ReplayFrameSample, ReplaySession, ReplaySoundMessage } from './replay-session.ts'
import { ATTN_NORM, noise, parseSentences, shotSound, spatialize, teamOfModel, type Listener } from './effect-rules.ts'

export { parseSentences, shotSound, spatialize }
import { DEATH_VIEW_TIME } from './view-seat.ts'
import { eyeHeight } from './replay-session.ts'
import { RELOAD_LEAD, ReloadTracker, isBodyReload, reloadSounds, type WeaponHold } from './reload-sounds.ts'

/** A sound placed in the reel: one mono file, its stereo gains and pitch. */
export type AudioCue = {
  /** Seconds into the reel; negative inside a clip's lead-in. */
  reelTime: number
  /** Path below `sound/`. */
  name: string
  left: number
  right: number
  /** Percent, 100 = original speed, as in GoldSrc. */
  pitch: number
  /** Entity and channel; a new sound on the same pair cuts the old one off. */
  channelKey: string | null
  /** Only stops the sound playing on `channelKey`. */
  stopOnly: boolean
  clip: number
}

/** Looks up the animations of the models a recording names. */
export type ModelAnimations = {
  /** Names a body sequence of a player model; null when the model could not be read. */
  body(modelPath: string): Promise<((sequence: number) => string | undefined) | null>
  /** The sequences of a weapon's first-person model. */
  view(weaponModel: string): Promise<Parameters<typeof reloadSounds>[2]>
}

export type ClipSpan = { reelStart: number; startTime: number; endTime: number }

/** GoldSrc channels: CHAN_AUTO (0) and CHAN_STATIC (6) never cut each other off. */
const CHAN_WEAPON = 1
const independentChannel = (channel: number) => channel === 0 || channel === 6

/** Seconds of sound before a clip starts that still ring into it. */
const CUE_LEAD = 1
const CLIP_FADE = 0.12
const SAMPLE_STEP = 1 / 60
/** Steps of the walk that finds out who is listening, and reloading, when a clip starts. */
const LEAD_STEP = 1 / 30

/**
 * Walks each clip from a little before its start to its end and turns the
 * demo's sounds and the weapon events into cues heard from the followed
 * player's position. Leaves the session at the last clip's end;
 * only the reload sounds, which need the models read, come later.
 */
export const collectAudioCues = (
  session: ReplaySession,
  clips: ClipSpan[],
  /** The entity index of the player the sound is heard through at a demo time. */
  listenerAt: (time: number, sample: ReplayFrameSample) => number,
  sentences: ReadonlyMap<string, string>,
  animations: ModelAnimations
): Promise<AudioCue[]> => {
  const cues: AudioCue[] = []
  const reloads: { holds: WeaponHold[]; from: number; clip: number }[] = []
  clips.forEach((clip, clipIndex) => {
    const from = Math.max(0, clip.startTime - CUE_LEAD)
    // Walk up to the start first, so a player who died just before it is
    // still the one listening, as in the picture, and a reload that began
    // before it is heard to its end.
    const before = Math.max(0, from - Math.max(DEATH_VIEW_TIME, RELOAD_LEAD))
    const tracker = new ReloadTracker()
    reloads.push({ holds: tracker.holds, from, clip: clipIndex })
    const track = (time: number, sample: ReplayFrameSample, listener: number) =>
      tracker.add(
        time,
        sample.players.map((player) => ({ ...player, sequence: Number(player.entity.sequence), origin: player.transform.origin })),
        sample.shooters,
        listener
      )
    session.seek(before)
    for (let time = before; time < from; time += LEAD_STEP) {
      const sample = session.sample(time)
      track(time, sample, listenerAt(time, sample))
    }
    const recording = session.recordSounds()
    session.seek(from)
    let taken = 0
    let previousTime = from - 1e-6
    let listener: Listener | null = null
    const reelTime = (time: number) => clip.reelStart + time - clip.startTime

    for (let time = from; time <= clip.endTime + 1e-6; time += SAMPLE_STEP) {
      const sample: ReplayFrameSample = session.sample(time)
      const followed = listenerAt(time, sample)
      track(time, sample, followed)
      const me = sample.players.find((player) => player.entityIndex === followed)
      if (me) {
        const [x, y, z] = me.transform.origin
        listener = { origin: [x, y, z + eyeHeight(me.entity)], yaw: me.transform.angles[1], entityIndex: followed }
      }
      // Before there is anyone to listen through (nobody in the match yet)
      // only sound without a place is heard: the announcer and commands.
      const heardFrom = listener
      const myTeam = me ? teamOfModel(me.model) : null
      const positionOf = (entityIndex: number) =>
        sample.players.find((player) => player.entityIndex === entityIndex)?.transform.origin

      for (const shot of heardFrom ? sample.shots : []) {
        const name = shotSound(shot, time * 1000 + shot.entityIndex)
        if (!name) continue
        const own = shot.entityIndex === followed
        const origin = positionOf(shot.entityIndex)
        if (!own && !origin) continue
        const [left, right] = own ? [1, 1] : spatialize(heardFrom as Listener, origin as number[], 1, ATTN_NORM)
        if (left + right <= 0.01) continue
        cues.push({
          reelTime: reelTime(time),
          name,
          left,
          right,
          // The CS client pitches gunshots 94–109 %.
          pitch: 94 + Math.floor(noise(time * 7 + shot.entityIndex) * 16),
          channelKey: `${shot.entityIndex}:${CHAN_WEAPON}`,
          stopOnly: false,
          clip: clipIndex
        })
      }

      // Sound messages are decoded slightly ahead of sampling; take them as
      // their time comes so positions match the moment they play.
      const due: ReplaySoundMessage[] = []
      while (taken < recording.messages.length && recording.messages[taken].time <= time) {
        const message = recording.messages[taken++]
        if (message.time > previousTime) due.push(message)
      }
      for (const message of due) {
        if (message.kind === 'sound') {
          if (!heardFrom) continue
          const key = independentChannel(message.channel) ? null : `${message.entityIndex}:${message.channel}`
          const own = message.entityIndex === followed
          const origin = own ? heardFrom.origin : message.origin
          const [left, right] = own ? [message.volume, message.volume] : spatialize(heardFrom, origin, message.volume, message.attenuation)
          if (!message.stop && left + right <= 0.01) continue
          cues.push({
            reelTime: reelTime(message.time),
            name: message.name,
            left,
            right,
            pitch: message.pitch,
            channelKey: key,
            stopOnly: message.stop,
            clip: clipIndex
          })
        } else if (message.kind === 'local') {
          cues.push({ reelTime: reelTime(message.time), name: message.name, left: message.volume, right: message.volume, pitch: 100, channelKey: null, stopOnly: false, clip: clipIndex })
        } else {
          // Radio is heard by the sender's team; sender 0 is the game itself.
          const sender = sample.players.find((player) => player.entityIndex === message.entityIndex)
          if (message.entityIndex !== 0 && sender && myTeam && teamOfModel(sender.model) !== myTeam) continue
          const name = sentences.get(message.sentence.replace(/^%?!/, '').toUpperCase())
          if (!name) continue
          cues.push({ reelTime: reelTime(message.time), name, left: 0.8, right: 0.8, pitch: message.pitch, channelKey: null, stopOnly: false, clip: clipIndex })
        }
      }
      previousTime = time
    }
    recording.stop()
  })
  return addReloadCues(cues, clips, reloads, animations)
}

const addReloadCues = async (
  cues: AudioCue[],
  clips: ClipSpan[],
  reloads: { holds: WeaponHold[]; from: number; clip: number }[],
  animations: ModelAnimations
): Promise<AudioCue[]> => {
  await Promise.all(
    reloads.flatMap(({ holds, from, clip }) =>
      holds.map(async (hold) => {
        const label = await animations.body(hold.modelPath)
        if (!label || !hold.bodies.some((body) => body.started && isBodyReload(label(body.sequence)))) return
        const view = hold.own ? await animations.view(hold.weaponModel) : null
        for (const { time, name, volume } of reloadSounds(hold, label, view)) {
          if (time < from || time > clips[clip].endTime) continue
          cues.push({
            reelTime: clips[clip].reelStart + time - clips[clip].startTime,
            name,
            left: volume,
            right: volume,
            pitch: 100,
            channelKey: null,
            stopOnly: false,
            clip
          })
        }
      })
    )
  )
  return cues
}

const SAMPLE_RATE = 48000
/** Highest sample level in the mix, just under full scale. */
const PEAK_LIMIT = 0.95

/**
 * Mixes cues into one stereo buffer with an OfflineAudioContext, so preview
 * and export hear the same thing. Each clip goes through its own gain with a
 * short fade at its cut; a compressor keeps stacked gunfire from clipping.
 */
export const mixAudioCues = async (
  cues: AudioCue[],
  clips: { reelStart: number; startTime: number; endTime: number }[],
  duration: number,
  load: (name: string) => Promise<ArrayBuffer | null>
): Promise<AudioBuffer> => {
  const context = new OfflineAudioContext(2, Math.max(1, Math.ceil(duration * SAMPLE_RATE)), SAMPLE_RATE)
  const compressor = context.createDynamicsCompressor()
  compressor.threshold.value = -18
  compressor.knee.value = 6
  compressor.ratio.value = 12
  compressor.attack.value = 0.003
  compressor.release.value = 0.15
  const master = context.createGain()
  master.gain.value = 0.7
  master.connect(compressor).connect(context.destination)

  const clipGains = clips.map((clip) => {
    const gain = context.createGain()
    const start = clip.reelStart
    const end = clip.reelStart + clip.endTime - clip.startTime
    gain.gain.setValueAtTime(0, 0)
    gain.gain.setValueAtTime(1, start)
    gain.gain.setValueAtTime(1, Math.max(start, end - CLIP_FADE))
    gain.gain.linearRampToValueAtTime(0, end)
    gain.connect(master)
    return gain
  })

  const decoded = new Map<string, Promise<AudioBuffer | null>>()
  const buffer = (name: string) => {
    const key = name.toLowerCase()
    let pending = decoded.get(key)
    if (!pending) {
      pending = load(`sound/${key}`).then(async (data) => {
        if (!data) return null
        try {
          return await context.decodeAudioData(data.slice(0))
        } catch (error) {
          console.warn('[reel] undecodable sound', key, error)
          return null
        }
      })
      decoded.set(key, pending)
    }
    return pending
  }
  const buffers = await Promise.all(cues.map((cue) => (cue.stopOnly ? null : buffer(cue.name))))

  // Not one file could be read: that is a failure, not a quiet stretch.
  if (cues.some((cue) => !cue.stopOnly) && !buffers.some(Boolean)) throw new Error('No sound file could be loaded.')

  const playing = new Map<string, AudioBufferSourceNode>()
  const ordered = cues.map((cue, index) => ({ cue, data: buffers[index] })).sort((a, b) => a.cue.reelTime - b.cue.reelTime)
  for (const { cue, data } of ordered) {
    const clip = clips[cue.clip]
    const clipStart = clip.reelStart
    const at = Math.max(cue.reelTime, clipStart)
    if (cue.channelKey) {
      // GoldSrc gives each entity channel one sound: a new one cuts the old.
      const key = `${cue.clip}:${cue.channelKey}`
      playing.get(key)?.stop(at)
      playing.delete(key)
      if (cue.stopOnly || !data) continue
    }
    if (!data || cue.stopOnly) continue
    const rate = Math.max(cue.pitch, 1) / 100
    // A sound started in the lead-in plays from where it would be at the cut.
    const offset = (at - cue.reelTime) * rate
    if (offset >= data.duration) continue

    const source = context.createBufferSource()
    source.buffer = data
    source.playbackRate.value = rate
    const merger = context.createChannelMerger(2)
    for (const [channel, level] of [[0, cue.left], [1, cue.right]] as const) {
      const gain = context.createGain()
      gain.channelCount = 1
      gain.channelCountMode = 'explicit'
      gain.channelInterpretation = 'speakers'
      gain.gain.value = level
      source.connect(gain).connect(merger, 0, channel)
    }
    merger.connect(clipGains[cue.clip])
    source.start(at, offset)
    if (cue.channelKey) playing.set(`${cue.clip}:${cue.channelKey}`, source)
  }
  const mixed = await context.startRendering()
  // The compressor evens out the level, but stacked gunfire can still peak
  // over full scale; scale the whole mix down so nothing clips in the MP4.
  let peak = 0
  for (let channel = 0; channel < mixed.numberOfChannels; channel++) {
    const data = mixed.getChannelData(channel)
    for (let index = 0; index < data.length; index++) peak = Math.max(peak, Math.abs(data[index]))
  }
  if (peak > PEAK_LIMIT) {
    const scale = PEAK_LIMIT / peak
    for (let channel = 0; channel < mixed.numberOfChannels; channel++) {
      const data = mixed.getChannelData(channel)
      for (let index = 0; index < data.length; index++) data[index] *= scale
    }
  }
  return mixed
}
