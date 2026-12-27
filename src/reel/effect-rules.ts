// Game rules for the reel's effects. Only type imports, so plain Node tests can load it.
import type { ReplayShot } from './replay-session.ts'

/** sound_nominal_clip_dist: attenuation 1 fades to silence over 1000 units. */
const NOMINAL_CLIP_DISTANCE = 1000
/** ATTN_NORM, used for gunshots. */
export const ATTN_NORM = 0.8
/**
 * Fire sounds the CS client plays for each weapon event (cl_dll events, CS
 * 1.6). `silenced` names the event parameter the game sets for a silencer.
 */
const WEAPON_SOUNDS: Record<string, { sounds: string[]; silenced?: { param: string; sounds: string[] } }> = {
  ak47: { sounds: ['weapons/ak47-1.wav', 'weapons/ak47-2.wav'] },
  aug: { sounds: ['weapons/aug-1.wav'] },
  awp: { sounds: ['weapons/awp1.wav'] },
  deagle: { sounds: ['weapons/deagle-1.wav', 'weapons/deagle-2.wav'] },
  elite_left: { sounds: ['weapons/elite_fire.wav'] },
  elite_right: { sounds: ['weapons/elite_fire.wav'] },
  famas: { sounds: ['weapons/famas-1.wav', 'weapons/famas-2.wav'] },
  fiveseven: { sounds: ['weapons/fiveseven-1.wav'] },
  g3sg1: { sounds: ['weapons/g3sg1-1.wav'] },
  galil: { sounds: ['weapons/galil-1.wav', 'weapons/galil-2.wav'] },
  glock18: { sounds: ['weapons/glock18-1.wav', 'weapons/glock18-2.wav'] },
  knife: { sounds: ['weapons/knife_slash1.wav', 'weapons/knife_slash2.wav'] },
  m249: { sounds: ['weapons/m249-1.wav', 'weapons/m249-2.wav'] },
  m3: { sounds: ['weapons/m3-1.wav'] },
  // ReGameDLL plays the M4A1 event with bparam1 = silenced, the USP with bparam2.
  m4a1: {
    sounds: ['weapons/m4a1_unsil-1.wav', 'weapons/m4a1_unsil-2.wav'],
    silenced: { param: 'bparam1', sounds: ['weapons/m4a1-1.wav'] }
  },
  mac10: { sounds: ['weapons/mac10-1.wav'] },
  mp5n: { sounds: ['weapons/mp5-1.wav', 'weapons/mp5-2.wav'] },
  p228: { sounds: ['weapons/p228-1.wav'] },
  p90: { sounds: ['weapons/p90-1.wav'] },
  scout: { sounds: ['weapons/scout_fire-1.wav'] },
  sg550: { sounds: ['weapons/sg550-1.wav'] },
  sg552: { sounds: ['weapons/sg552-1.wav', 'weapons/sg552-2.wav'] },
  tmp: { sounds: ['weapons/tmp-1.wav', 'weapons/tmp-2.wav'] },
  ump45: { sounds: ['weapons/ump45-1.wav'] },
  usp: {
    sounds: ['weapons/usp_unsil-1.wav'],
    silenced: { param: 'bparam2', sounds: ['weapons/usp1.wav', 'weapons/usp2.wav'] }
  },
  xm1014: { sounds: ['weapons/xm1014-1.wav'] }
}

/** Deterministic 0–1 value, so a reel always sounds the same. */
export const noise = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

/** The fire sound for a weapon event, or null for events that make none. */
export const shotSound = (shot: ReplayShot, seed: number): string | null => {
  const entry = WEAPON_SOUNDS[shot.weapon]
  if (!entry) return null
  const sounds = entry.silenced && shot.args?.[entry.silenced.param] ? entry.silenced.sounds : entry.sounds
  return sounds[Math.floor(noise(seed) * sounds.length) % sounds.length]
}

export type Listener = { origin: [number, number, number]; yaw: number; entityIndex: number }

/**
 * GoldSrc's stereo spatialisation (S_SpatializeChannel): volume falls off
 * linearly with distance × attenuation / 1000 and pans by the angle to the
 * listener's right. Pan is softened a little for headphones.
 */
export const spatialize = (
  listener: Listener,
  origin: readonly number[],
  volume: number,
  attenuation: number
): [number, number] => {
  const dx = origin[0] - listener.origin[0]
  const dy = origin[1] - listener.origin[1]
  const dz = origin[2] - listener.origin[2]
  const distance = Math.hypot(dx, dy, dz)
  const fade = Math.max(0, 1 - (distance * attenuation) / NOMINAL_CLIP_DISTANCE)
  if (fade === 0) return [0, 0]
  const yaw = (listener.yaw * Math.PI) / 180
  const dot = distance > 1 ? (dx * Math.sin(yaw) - dy * Math.cos(yaw)) / distance : 0
  const pan = dot * 0.7
  return [volume * fade * (1 - pan), volume * fade * (1 + pan)]
}

export const teamOfModel = (model: string): 'ct' | 'terrorist' | null => {
  if (/^(?:urban|gsg9|gign|sas|vip|spetsnaz|player_ct)$/i.test(model)) return 'ct'
  if (/^(?:terror|leet|arctic|guerilla|militia|player_t)$/i.test(model)) return 'terrorist'
  return null
}

/** The announcer's lines, the same in every version of the game, for when its sentence list cannot be read. */
const ANNOUNCER_LINES = ['terwin', 'ctwin', 'rounddraw', 'bombpl', 'bombdef']

/** Reads `sound/sentences.txt`: `MRAD_terwin radio/terwin` → `radio/terwin.wav`. */
export const parseSentences = (text: string): Map<string, string> => {
  const sentences = new Map(ANNOUNCER_LINES.map((line) => [`MRAD_${line.toUpperCase()}`, `radio/${line}.wav`]))
  for (const line of text.split(/\r?\n/)) {
    const fields = line.trim().split(/\s+/)
    if (fields.length < 2 || fields[0].startsWith('//')) continue
    const word = fields.slice(1).find((field) => field.includes('/'))
    if (word) sentences.set(fields[0].toUpperCase(), `${word.replace(/[(].*$/, '')}.wav`)
  }
  return sentences
}

/**
 * GoldSrc's muzzle flash studio events: 5001, 5011, 5021 and 5031 flash at
 * attachment 0–3 of the model playing the sequence.
 */
export const muzzleFlashAttachment = (event: number): number | null =>
  event >= 5001 && event <= 5031 && (event - 5001) % 10 === 0 ? (event - 5001) / 10 : null

/**
 * R_MuzzleFlash's `type` from the event options: the last digit picks
 * `sprites/muzzleflash1–3.spr`, the tens give the scale in tenths (0 → 0.5).
 */
export const parseMuzzleFlashType = (options: string): { sprite: number; scale: number } => {
  const type = Number.parseInt(options, 10)
  if (!Number.isFinite(type) || type < 0) return { sprite: 0, scale: 0.5 }
  const scale = Math.floor(type / 10) * 0.1
  return { sprite: (type % 10) % 3, scale: scale || 0.5 }
}

/** The first muzzle flash event of a sequence, as an attachment index and type. */
export const sequenceMuzzleFlash = (
  sequence: { events: { event: number; frame: number; options: string }[] } | undefined
): { attachment: number; options: string } | null => {
  for (const event of sequence?.events ?? []) {
    const attachment = muzzleFlashAttachment(event.event)
    if (attachment !== null) return { attachment, options: event.options }
  }
  return null
}

type HudEntry = { name: string; sheet: string; x: number; y: number; width: number; height: number }

/** How much of a temporary entity's light is lost each second once its life is over (the engine's `fadeSpeed`). */
const GLOW_FADE_SPEED = 0.5

/** Seconds a TE_GLOWSPRITE stays visible: its life, then the engine's fade out. */
export const glowLifetime = (life: number): number => life + 1 / GLOW_FADE_SPEED

/** Strength of a TE_GLOWSPRITE at `age` seconds, from 0 to 1. */
export const glowStrength = (age: number, life: number): number =>
  age <= life ? 1 : Math.max(0, 1 - (age - life) * GLOW_FADE_SPEED)

/**
 * Reads `sprites/hud.txt`: a count, then lines of
 * `name resolution sheet x y width height`. Keeps the 640 entries.
 */
export const parseHudText = (text: string): HudEntry[] => {
  const entries = new Map<string, HudEntry>()
  for (const line of text.split(/\r?\n/)) {
    const fields = line.trim().split(/\s+/)
    if (fields.length < 7 || fields[1] !== '640') continue
    const [name, , sheet, x, y, width, height] = fields
    const numbers = [x, y, width, height].map(Number)
    if (numbers.some((value) => !Number.isFinite(value))) continue
    entries.set(name.toLowerCase(), {
      name: name.toLowerCase(),
      sheet,
      x: numbers[0],
      y: numbers[1],
      width: numbers[2],
      height: numbers[3]
    })
  }
  return [...entries.values()]
}

/** The death notice icon name for a DeathMsg weapon, such as `ak47` → `d_ak47`. */
export const killIconName = (weapon: string): string => {
  const name = weapon.toLowerCase()
  if (!name || name === 'world' || name === 'worldspawn') return 'd_skull'
  return `d_${name}`
}

