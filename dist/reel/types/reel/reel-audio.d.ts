import type { ReplayFrameSample, ReplaySession } from './replay-session.ts';
import { parseSentences, shotSound, spatialize } from './effect-rules.ts';
export { parseSentences, shotSound, spatialize };
import { reloadSounds } from './reload-sounds.ts';
/** A sound placed in the reel: one mono file, its stereo gains and pitch. */
export type AudioCue = {
    /** Seconds into the reel; negative inside a clip's lead-in. */
    reelTime: number;
    /** Path below `sound/`. */
    name: string;
    left: number;
    right: number;
    /** Percent, 100 = original speed, as in GoldSrc. */
    pitch: number;
    /** Entity and channel; a new sound on the same pair cuts the old one off. */
    channelKey: string | null;
    /** Only stops the sound playing on `channelKey`. */
    stopOnly: boolean;
    clip: number;
};
/** Looks up the animations of the models a recording names. */
export type ModelAnimations = {
    /** Names a body sequence of a player model; null when the model could not be read. */
    body(modelPath: string): Promise<((sequence: number) => string | undefined) | null>;
    /** The sequences of a weapon's first-person model. */
    view(weaponModel: string): Promise<Parameters<typeof reloadSounds>[2]>;
};
export type ClipSpan = {
    reelStart: number;
    startTime: number;
    endTime: number;
};
/**
 * Walks each clip from a little before its start to its end and turns the
 * demo's sounds and the weapon events into cues heard from the followed
 * player's position. Leaves the session at the last clip's end;
 * only the reload sounds, which need the models read, come later.
 */
export declare const collectAudioCues: (session: ReplaySession, clips: ClipSpan[], 
/** The entity index of the player the sound is heard through at a demo time. */
listenerAt: (time: number, sample: ReplayFrameSample) => number, sentences: ReadonlyMap<string, string>, animations: ModelAnimations) => Promise<AudioCue[]>;
/**
 * Mixes cues into one stereo buffer with an OfflineAudioContext, so preview
 * and export hear the same thing. Each clip goes through its own gain with a
 * short fade at its cut; a compressor keeps stacked gunfire from clipping.
 */
export declare const mixAudioCues: (cues: AudioCue[], clips: {
    reelStart: number;
    startTime: number;
    endTime: number;
}[], duration: number, load: (name: string) => Promise<ArrayBuffer | null>) => Promise<AudioBuffer>;
