import type { ReplayFrameSample } from './replay-session.ts';
import type { HighlightClip } from './highlight-picker.ts';
import { type KillIcons } from './kill-icons.ts';
import type { ConsoleText } from './hud-font.ts';
import { drawScope, hasCrosshair, type CrosshairLook } from './crosshair.ts';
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
/**
 * Chat as the game draws it: up to five lines above the health, the sender's
 * name in the team's colour and the rest in the chat colour.
 */
export declare const drawChat: (context: HudContext, height: number, messages: ReplayFrameSample["chatMessages"], text: ConsoleText) => void;
/** Title for a clip, such as "1v3 CLUTCH · 3K". */
export declare const clipTitle: (clip: HighlightClip) => string;
/**
 * The crosshair rule and the sniper scope live in crosshair.ts; they stay
 * exported here for the code that has always taken them from this file.
 */
export { drawScope, hasCrosshair };
/**
 * Draws the reel overlay. Everything is painted into the output canvas so the
 * exported video carries it; nothing is HTML on top. Sizes scale with the
 * shorter side so 16:9 and 9:16 outputs look alike.
 */
export declare const drawHud: (context: HudContext, width: number, height: number, sample: ReplayFrameSample, info: HudClipInfo, watermark: string, icons?: KillIcons, 
/** False leaves out the title card and the corner text; the crosshair and kill feed stay. */
labels?: boolean, 
/** False when the picture is not through the player's eyes. */
crosshair?: boolean, 
/** The game's own console text, to draw the kill feed as the game does; without it the feed is in boxes. */
consoleText?: ConsoleText | null, 
/** How the crosshair looks at this moment; without it, as for a player standing still who has not fired. */
crosshairLook?: CrosshairLook | null) => void;
