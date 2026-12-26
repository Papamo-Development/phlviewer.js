import type { ReplayShot } from './replay-session.ts';
/** ATTN_NORM, used for gunshots. */
export declare const ATTN_NORM = 0.8;
/** Deterministic 0–1 value, so a reel always sounds the same. */
export declare const noise: (seed: number) => number;
/** The fire sound for a weapon event, or null for events that make none. */
export declare const shotSound: (shot: ReplayShot, seed: number) => string | null;
export type Listener = {
    origin: [number, number, number];
    yaw: number;
    entityIndex: number;
};
/**
 * GoldSrc's stereo spatialisation (S_SpatializeChannel): volume falls off
 * linearly with distance × attenuation / 1000 and pans by the angle to the
 * listener's right. Pan is softened a little for headphones.
 */
export declare const spatialize: (listener: Listener, origin: readonly number[], volume: number, attenuation: number) => [number, number];
export declare const teamOfModel: (model: string) => "ct" | "terrorist" | null;
/** Reads `sound/sentences.txt`: `MRAD_terwin radio/terwin` → `radio/terwin.wav`. */
export declare const parseSentences: (text: string) => Map<string, string>;
/**
 * GoldSrc's muzzle flash studio events: 5001, 5011, 5021 and 5031 flash at
 * attachment 0–3 of the model playing the sequence.
 */
export declare const muzzleFlashAttachment: (event: number) => number | null;
/**
 * R_MuzzleFlash's `type` from the event options: the last digit picks
 * `sprites/muzzleflash1–3.spr`, the tens give the scale in tenths (0 → 0.5).
 */
export declare const parseMuzzleFlashType: (options: string) => {
    sprite: number;
    scale: number;
};
/** The first muzzle flash event of a sequence, as an attachment index and type. */
export declare const sequenceMuzzleFlash: (sequence: {
    events: {
        event: number;
        frame: number;
        options: string;
    }[];
} | undefined) => {
    attachment: number;
    options: string;
} | null;
type HudEntry = {
    name: string;
    sheet: string;
    x: number;
    y: number;
    width: number;
    height: number;
};
/** Seconds a TE_GLOWSPRITE stays visible: its life, then the engine's fade out. */
export declare const glowLifetime: (life: number) => number;
/** Strength of a TE_GLOWSPRITE at `age` seconds, from 0 to 1. */
export declare const glowStrength: (age: number, life: number) => number;
/**
 * Reads `sprites/hud.txt`: a count, then lines of
 * `name resolution sheet x y width height`. Keeps the 640 entries.
 */
export declare const parseHudText: (text: string) => HudEntry[];
/** The death notice icon name for a DeathMsg weapon, such as `ak47` → `d_ak47`. */
export declare const killIconName: (weapon: string) => string;
export {};
