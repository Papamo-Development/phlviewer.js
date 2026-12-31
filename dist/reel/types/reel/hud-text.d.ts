import type { HudText } from '../Replay/ReplayState.ts';
import type { TextFace } from './hud-font.ts';
import type { HudContext } from './reel-hud.ts';
/**
 * The game's HUD is laid out in screen pixels. The reel draws it for a screen
 * 480 pixels tall and enlarges that to the picture, so every part keeps the
 * size it has in a 640×480 game whatever the output is.
 */
export declare const HUD_SCREEN_HEIGHT = 480;
/** Output pixels per HUD pixel. */
export declare const hudScale: (height: number) => number;
/** The colour of a letter at this moment, as two additive layers: its own and the effect's. */
type LetterColor = {
    own: number;
    effect: number;
};
/**
 * How bright each letter is `time` seconds into a message, after
 * CHudMessage::MessageScanStart and MessageScanNextChar. The game mixes the
 * text colour with black (a fade) or with the effect colour; since it draws
 * additively, the mix is the same as two layers of those strengths.
 */
export declare const letterColors: (text: HudText, letters: number, lineBreaks: number, time: number) => LetterColor[];
/**
 * Draws one server message as the game does (CHudMessage::MessageDrawScan):
 * in the HUD font, additively, so it lets the picture behind it show through
 * and has no outline. Lines are centred or aligned as the message asks.
 */
export declare const drawHudText: (context: HudContext, width: number, height: number, font: TextFace, text: HudText, time: number, 
/** The lines to show in place of the message's own, such as a translation. */
replacement?: string[]) => void;
export {};
