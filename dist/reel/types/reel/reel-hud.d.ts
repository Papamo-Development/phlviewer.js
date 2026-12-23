import type { ReplayFrameSample } from './replay-session.ts';
import type { HighlightClip } from './highlight-picker.ts';
import { type KillIcons } from './kill-icons.ts';
export type HudContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export type HudClipInfo = {
    /** The highlight on screen; null while browsing the match outside the clips. */
    clip: HighlightClip | null;
    /** Round number as players count it. */
    roundLabel: number;
    playerName: string;
    /** 1-based position of this clip in the reel, and the reel length. */
    index: number;
    total: number;
};
/** Title for a clip, such as "1v3 CLUTCH · 3K". */
export declare const clipTitle: (clip: HighlightClip) => string;
export declare const hasCrosshair: (weapon: string | null) => boolean;
/**
 * The sniper scope: black around a round lens as tall as the picture, with a
 * thin line across and down the middle. Draw it under the HUD numbers, as
 * the game does.
 */
export declare const drawScope: (context: HudContext, width: number, height: number) => void;
/**
 * Draws the reel overlay. Everything is painted into the output canvas so the
 * exported video carries it; nothing is HTML on top. Sizes scale with the
 * shorter side so 16:9 and 9:16 outputs look alike.
 */
export declare const drawHud: (context: HudContext, width: number, height: number, sample: ReplayFrameSample, info: HudClipInfo, watermark: string, icons?: KillIcons, 
/** False leaves out the title card and the corner text; the crosshair and kill feed stay. */
labels?: boolean, 
/** False when the picture is not through the player's eyes. */
crosshair?: boolean) => void;
