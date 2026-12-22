type Vec3 = readonly [number, number, number];
/** Strength of each arc, 0–1: front, right, rear, left (the sprite's frame order). */
export type DamageSides = [number, number, number, number];
export type DamageHit = {
    time: number;
    sides: DamageSides;
};
/** Arcs are drawn while above this and fade at FADE_RATE per second, as in the HL client. */
export declare const PAIN_VISIBLE = 0.4;
/**
 * Arc strengths for damage from `from` to a player at `origin` facing `yaw`
 * degrees, as CHudHealth::CalcDamageDirection works them out. Damage with no
 * source, such as a fall or the bomb, lights all four.
 */
export declare const damageSides: (origin: Vec3, yaw: number, from: Vec3 | null) => DamageSides;
/** Arc strengths at `time`: each hit sets a side to at least its value, then it fades. */
export declare const damageAt: (hits: readonly DamageHit[], time: number) => DamageSides;
export type AttackerCandidate = {
    /** Eye position. */
    eye: Vec3;
    /** Unit view direction. */
    forward: Vec3;
    /** Seconds since this player last fired, Infinity when unknown. */
    sinceShot: number;
};
/**
 * The likeliest attacker of a player at `target`: an enemy aiming closest at
 * them, preferring one who just fired. Null when nobody aims near them.
 */
export declare const likeliestAttacker: <T extends AttackerCandidate>(target: Vec3, candidates: readonly T[]) => T | null;
export {};
