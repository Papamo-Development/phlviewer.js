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
};
/** The icon redrawn in another colour; the sprites are pre-tinted HUD orange. */
export declare const tinted: (icon: KillIcon, color: readonly [number, number, number]) => CanvasImageSource;
/**
 * Draws the Counter-Strike 1.6 HUD from the game's own `640hud` sprites, at
 * the game's 640×480 positions scaled to the output height.
 */
export declare const drawGameHud: (context: HudContext, width: number, height: number, sprites: KillIcons, data: GameHudData) => void;
export {};
