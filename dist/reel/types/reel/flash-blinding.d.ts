/** A blinding flash for the followed player: full white, then fading out. */
export type Blinding = {
    start: number;
    hold: number;
    fade: number;
};
/** What the followed player sees of a point: its distance, and how head-on (-1 to 1). */
export type FlashView = {
    distance: number;
    facing: number;
};
/**
 * How a flashbang going off at `start` blinds the player, given their view of
 * it; null when it is behind a wall (`view` null) or too far. As in the game,
 * closer and more head-on blinds for longer, and a flash behind the player
 * still whites the screen out briefly.
 */
export declare const blindingFor: (start: number, view: FlashView | null) => Blinding | null;
/** How white the screen is at `time`: 0 to 1. */
export declare const whiteoutAt: (blindings: readonly Blinding[], time: number) => number;
/** How long the player stays blinded after `time`, out of how long in all; null when not blinded. */
export declare const blindnessAt: (blindings: readonly Blinding[], time: number) => {
    remaining: number;
    total: number;
} | null;
