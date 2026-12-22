import type { HudContext } from './reel-hud.ts';
import type { KillIcons } from './kill-icons.ts';
/** One teammate's label: where the head is on screen and what to say. */
export type AllyTag = {
    /** Canvas pixels of the point at the top of the head. */
    x: number;
    y: number;
    /** Game units in front of the camera. */
    depth: number;
    name: string;
    /** 1–100, or null when the demo does not say. */
    health: number | null;
    /** HUD sprite name of the held weapon, such as `d_ak47`; null for none. */
    icon: string | null;
};
/** Label size in percent for a teammate `depth` units ahead: 80 close up, 30 far away. */
export declare const allyTagScale: (depth: number) => number;
/** Full strength up to 1950 units, then a smooth fade to nothing at 5400. */
export declare const allyTagOpacity: (depth: number) => number;
/**
 * Draws teammate labels as the game does: the weapon icon, the name, the
 * health below it coloured by how much is left, and a pointer down to the
 * player. They shrink and fade with distance and show through walls.
 */
export declare const drawAllyTags: (context: HudContext, width: number, height: number, tags: readonly AllyTag[], icons: KillIcons) => void;
