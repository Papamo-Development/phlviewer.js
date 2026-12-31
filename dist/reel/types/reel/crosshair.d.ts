import type { ReplayFrameSample } from './replay-session.ts';
type HudContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
type Picture = HTMLCanvasElement | OffscreenCanvas;
type Rgb = readonly [number, number, number];
/** The game's cl_crosshair_color default; CS 1.3 has this green built in. */
export declare const CROSSHAIR_COLOR: Rgb;
/**
 * The game moves the crosshair once per drawn frame, not per second, so how
 * fast the gap closes depends on the player's frame rate. A recording does
 * not say what it was; 100 a second is what players of these games run.
 */
export declare const CROSSHAIR_FRAME_RATE = 100;
/** Weapons the game gives no crosshair: the player aims them through the scope. */
export declare const SCOPED_WEAPONS: Set<string>;
export declare const hasCrosshair: (weapon: string | null) => boolean;
/** What the player is doing, as far as it changes the crosshair. */
export type CrosshairStance = {
    /** False while jumping or falling. */
    onGround: boolean;
    /** Fully crouched. */
    ducking: boolean;
    /** Units a second, in all three directions as the game measures it. */
    speed: number;
};
/** The table's gap and per-shot growth for a weapon name such as `ak47`. */
export declare const weaponDistances: (weapon: string | null) => readonly [number, number];
/**
 * The smallest gap a weapon has in a stance (the `iDistance` the game works
 * out every frame): doubled in the air, half when crouched with a pistol,
 * half as much again when running. The game keeps it in a whole number.
 */
export declare const restingDistance: (weapon: string | null, stance?: CrosshairStance) => number;
/** What to draw: the gap and bar length in HUD pixels and the brightness, 0 to 255. */
export type CrosshairLook = {
    distance: number;
    length: number;
    alpha: number;
};
/** The crosshair of a weapon nobody has fired for a while, standing still. */
export declare const restingCrosshair: (weapon?: string | null, stance?: CrosshairStance) => CrosshairLook;
/**
 * One player's crosshair over time. It repeats the game's per-frame
 * arithmetic: a frame with a new shot widens the gap and dims the bars, every
 * other frame closes the gap a little and brightens them, and the gap never
 * goes below what the weapon and stance give.
 */
export declare class CrosshairState {
    private distance;
    private alpha;
    private time;
    /** The part of a game frame left over from the last step. */
    private carry;
    /** Shots not yet shown, when a step was shorter than a game frame. */
    private pendingShots;
    /** Moves the crosshair to `time` and returns how it looks then. */
    update(time: number, weapon: string | null, shots: number, stance?: CrosshairStance): CrosshairLook;
}
/**
 * The crosshairs of every player in a recording, fed one sample at a time.
 * A recording has no velocity and no "on the ground" flag, so the speed comes
 * from how far a player moved since the last sample, and being in the air
 * from the jump animation or a fast change of height.
 */
export declare class CrosshairTracker {
    private readonly players;
    private time;
    /**
     * Feeds one sample. `jumping` says whether a player's legs play the jump
     * animation; leave it out when the models are not known.
     */
    track(sample: ReplayFrameSample, jumping?: (player: ReplayFrameSample['players'][number]) => boolean): void;
    /** The crosshair of a player at the last sample; null for someone not tracked, such as the dead. */
    look(entityIndex: number): CrosshairLook | null;
}
export type CrosshairOptions = {
    /** cl_crosshair_color; the default green when left out. */
    color?: Rgb;
    /** cl_crosshair_translucent: true (the default) adds the bars to the picture, false paints them over it. */
    translucent?: boolean;
};
/**
 * Draws the four bars where CHudAmmo::DrawCrosshair puts them on a 640×480
 * screen: one HUD pixel thick, `length` long, starting `distance` from the
 * centre, with the game's whole-pixel rounding (which is why the left and
 * upper bars sit one pixel closer than the others).
 */
export declare const drawCrosshair: (context: HudContext, width: number, height: number, look: CrosshairLook, options?: CrosshairOptions) => void;
/** A game picture ready to draw, in HUD pixels. */
export type ScopePicture = {
    image: Picture;
    width: number;
    height: number;
};
/**
 * What the scope is made of. CS 1.3 builds it for a 640×480 screen from eight
 * black sprites around the weapon's own 256×256 zoom sprite; CS 1.6 stretches
 * four quarter-circle pictures over a square as tall as the screen.
 */
export type ScopeArt = {
    /** The zoom sprite named in `sprites/weapon_<name>.txt`, by weapon: thin lines with dots. */
    zoom: ReadonlyMap<string, ScopePicture>;
    /** CS 1.3: the pieces around the middle by name, such as `top_left`. */
    pieces: ReadonlyMap<string, ScopePicture> | null;
    /** CS 1.6: the corners of the lens from the top left, clockwise. */
    arcs: readonly [ScopePicture, ScopePicture, ScopePicture, ScopePicture] | null;
};
/**
 * The opacity of a 32-bit TGA, as a black picture with that opacity. The
 * game draws the scope corners in black through the file's alpha channel.
 */
export declare const tgaBlackMask: (buffer: ArrayBuffer) => {
    width: number;
    height: number;
    data: Uint8Array;
} | null;
/** The CS 1.3 scope sprites around the middle, by file name. */
export declare const SCOPE_PIECES: readonly ["top_left", "top", "top_right", "left", "right", "bottom_left", "bottom", "bottom_right"];
/**
 * The sniper scope. With CS 1.3 art it is the game's nine sprites as on a
 * 640×480 screen, black beyond them on a wider picture. With CS 1.6 art it
 * is CHudSniperScope::Draw: the four corners over a square as tall as the
 * screen, black to the sides, a line one pixel below the middle and one a
 * pixel left of it, and the weapon's zoom sprite in the centre as
 * CHudAmmo::Draw adds it. Draw it under the HUD numbers, as the game does.
 */
export declare const drawScope: (context: HudContext, width: number, height: number, art?: ScopeArt | null, weapon?: string | null) => void;
export {};
