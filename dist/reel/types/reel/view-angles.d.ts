/**
 * GoldSrc stores a player's view pitch in the entity as pitch / -3, as an
 * angle in 0-360. Wrap it to ±180 first: 359.6 means -0.4, not a full turn.
 */
export declare const viewPitchFromEntity: (networkPitch: number) => number;
/** How far a player's eyes are above their origin: lower while crouching. */
export declare const eyeHeight: (entity: any) => number;
