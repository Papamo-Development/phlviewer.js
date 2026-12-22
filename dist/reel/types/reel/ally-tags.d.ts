import type { HudContext } from './reel-hud.ts';
import type { KillIcons } from './kill-icons.ts';
/** One teammate's label: where the head is on screen and what to say. */
export type AllyTag = {
    /** Canvas pixels of the point above the head. */
    x: number;
    y: number;
    /** Game units from the camera. */
    distance: number;
    name: string;
    /** 1–100, or null when the demo does not say. */
    health: number | null;
    /** HUD sprite name of the held weapon, such as `d_ak47`; null for none. */
    icon: string | null;
};
/**
 * Draws teammate labels as the game's team HUD does: the weapon icon, the name
 * and health on one line, and a pointer down to the player. They shrink and
 * fade with distance and stay on screen through walls.
 */
export declare const drawAllyTags: (context: HudContext, width: number, height: number, tags: readonly AllyTag[], icons: KillIcons) => void;
