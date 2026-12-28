type SoundSequence = {
    label: string;
    fps: number;
    frameCount: number;
    events: {
        event: number;
        frame: number;
        options: string;
    }[];
};
/** First-person reload animations. Shotguns load shell by shell; theirs starts with `start_reload`. */
export declare const RELOAD_SEQUENCES: RegExp[];
/** Whether a player model's sequence is a reload, such as `crouch_reload_ak47`. */
export declare const isBodyReload: (label: string | undefined) => boolean;
/** Seconds the longest reload takes (the M249's 4.7): how far back one can still be heard. */
export declare const RELOAD_LEAD = 5;
/** What the tracker needs of a player at one moment. */
export type ReloadingPlayer = {
    entityIndex: number;
    alive: boolean;
    modelPath: string | null;
    weaponModel: string | null;
    sequence: number;
    origin: readonly number[];
};
/** One player holding one weapon, with the body animations started meanwhile. */
export type WeaponHold = {
    entityIndex: number;
    modelPath: string;
    weaponModel: string;
    /** Heard as the player's own rather than from nearby. */
    own: boolean;
    shots: number[];
    /** `volume` is how loud a reload starting here is to somebody nearby. */
    bodies: {
        time: number;
        sequence: number;
        started: boolean;
        volume: number;
    }[];
    until: number;
};
export type ReloadSound = {
    time: number;
    name: string;
    volume: number;
};
/** Follows every player's weapon and body animation through a stretch of the match. */
export declare class ReloadTracker {
    readonly holds: WeaponHold[];
    private readonly open;
    private readonly sequences;
    add(time: number, players: readonly ReloadingPlayer[], shooters: readonly number[], listener: number): void;
}
/**
 * The reload sounds heard while a player held a weapon. `bodyLabel` names a
 * body sequence; `view` is the weapon's first-person model's sequences, needed
 * for the listener's own reloads only.
 */
export declare const reloadSounds: (hold: WeaponHold, bodyLabel: (sequence: number) => string | undefined, view: readonly SoundSequence[] | null) => ReloadSound[];
export {};
