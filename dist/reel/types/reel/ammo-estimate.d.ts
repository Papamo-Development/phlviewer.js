/** CS 1.6 magazine size and maximum reserve. */
export declare const WEAPON_AMMO: Record<string, [number, number]>;
/** Weapon name for a third-person model: `models/p_mp5.mdl` → `mp5navy`. */
export declare const weaponFromModel: (model: string | null | undefined) => string | null;
/** A clip below zero is a weapon with no magazine: only `reserve`, how many are carried, shows. */
export type AmmoCount = {
    clip: number;
    reserve: number;
};
export declare const carriedCount: (weapon: string | null) => AmmoCount | null;
export declare class AmmoEstimator {
    private readonly weapons;
    private reloading;
    /** Feeds one sample: the held weapon, shots fired since the last sample, and whether a reload animation plays. */
    update(weapon: string | null, shots: number, reloading: boolean): void;
    private refill;
    get(weapon: string | null): AmmoCount | null;
    private ensure;
}
