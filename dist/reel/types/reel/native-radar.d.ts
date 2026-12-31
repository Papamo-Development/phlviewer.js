import type { HudContext } from './reel-hud.ts';
type RadarPosition = {
    x: number;
    y: number;
    z: number;
};
type RadarMark = 'dot' | 'above' | 'below';
/** The radar's own sprite, tinted the game's green and ready to draw additively. */
export type NativeRadarSprite = {
    width: number;
    height: number;
    image: HTMLCanvasElement | OffscreenCanvas;
};
export type NativeRadarData = {
    viewer: RadarPosition;
    viewYaw: number;
    viewerTeam: 'ct' | 'terrorist';
    /** Teammates of the viewed player, excluding the viewer. */
    teammates: readonly (RadarPosition & {
        alive: boolean;
        carriesBomb?: boolean;
        vip?: boolean;
    })[];
    bomb?: (RadarPosition & {
        planted: boolean;
    }) | null;
    /** Replay seconds since the current bomb drop or plant message. */
    time: number;
};
/** Projects GoldSrc positions to HUD pixels relative to the radar centre. */
export declare const worldToRadar: (viewer: RadarPosition, viewYaw: number, object: RadarPosition, maxRadius: number) => RadarPosition;
/** The projected height is viewer minus object, so negative means the object is higher. */
export declare const radarMark: (dz: number) => RadarMark;
/**
 * Loads the radar sprite named by `sprites/hud.txt` (the 640 pixel set) and
 * tints it. The sprite is additive: black adds nothing, so the picture behind
 * the radar shows through it.
 */
export declare const loadNativeRadar: (file: (path: string) => Promise<ArrayBuffer | null>) => Promise<NativeRadarSprite | null>;
/**
 * Draws the player's radar in the top left corner as the game does: the green
 * sprite added to the picture, a white mark per living teammate (red for the
 * bomb carrier or VIP) turned so that the viewer looks up the radar, and for
 * a terrorist the dropped or planted bomb, flashing. `scale` is output pixels
 * per HUD pixel.
 */
export declare const drawNativeRadar: (context: HudContext, scale: number, sprite: NativeRadarSprite, data: NativeRadarData) => void;
export {};
