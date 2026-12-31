import type { KillIcon, KillIcons } from './kill-icons.ts';
type HudContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
/** What the CS HUD shows for the followed player; null hides a part. */
export type GameHudData = {
    health: number | null;
    armor: number | null;
    helmet: boolean;
    money: number | null;
    ammo: {
        clip: number;
        reserve: number;
    } | null;
    /** Weapon name for its ammo icon, such as `ak47`. */
    weapon: string | null;
    roundTimeLeft: number | null;
    bombPlanted: boolean;
    /** Damage arc strengths: front, right, rear, left, from `damageAt`. */
    damage: readonly [number, number, number, number];
    /** The recording's time in seconds, for the parts that blink. */
    time?: number;
    /**
     * Seconds since each number last changed; the game brightens a number that
     * changed and lets it dim again over five seconds. Left out, nothing flashes.
     */
    since?: {
        health?: number;
        armor?: number;
        ammo?: number;
        money?: number;
    };
    /** How much the money last changed by, shown above it while it flashes. */
    moneyDelta?: number;
};
/**
 * Remembers when a HUD number last changed, for its flash. Going back in time
 * (a seek) or watching someone else forgets it: nothing flashes until the
 * next change.
 */
export declare class ValueClock {
    private value;
    private owner;
    private changedAt;
    private lastTime;
    /** The amount of the last change. */
    delta: number;
    /** Seconds since `value` last changed, as of `time`; `owner` is whose number it is. */
    since(value: number | null, time: number, owner?: unknown): number;
}
/** The icon redrawn in another colour; the sprites are pre-tinted HUD orange. */
export declare const tinted: (icon: KillIcon, color: readonly [number, number, number]) => CanvasImageSource;
/**
 * Draws the player's HUD from the game's own `640hud` sprites exactly where
 * the game puts each part on a 640×480 screen (CHudHealth, CHudBattery,
 * CHudTimer, CHudAmmo and CHudMoney), enlarged to the output height. Like the
 * game it adds the sprites to the picture at a low strength, so they are
 * see-through, and works in whole HUD pixels.
 */
export declare const drawGameHud: (context: HudContext, width: number, height: number, sprites: KillIcons, data: GameHudData) => void;
export {};
