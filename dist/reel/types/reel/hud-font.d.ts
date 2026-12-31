import type { HudContext } from './reel-hud.ts';
type FontCanvas = HTMLCanvasElement | OffscreenCanvas;
/**
 * One of the game's own bitmap fonts (a `qfont_t` lump of `gfx.wad` or
 * `fonts.wad`): 256 glyphs of one height in a 256 pixel wide picture.
 */
export type BitmapFont = {
    /** Height of every glyph, in font pixels. */
    height: number;
    /** Width of each glyph by character code; 0 for a character the font lacks. */
    widths: Uint8Array;
    /** Left and top of each glyph in the picture, by character code. */
    origins: Uint16Array;
    pictureWidth: number;
    pictureHeight: number;
    /** Brightness of every picture pixel, 0 to 255. */
    levels: Uint8Array;
    /** 1 where the pixel is part of a glyph (or its outline), 0 where it is empty. */
    solid: Uint8Array;
    /** Tinted copies of the picture, by colour and blending. */
    tinted: Map<string, FontCanvas>;
};
/**
 * The fonts the engine draws HUD text with. `credits` is the "HUD font"
 * (`creditsfont` in `gfx.wad`): server messages on the screen. `console` are
 * the three sizes of the console font (`font0`…`font2` in `fonts.wad`): chat,
 * the names in the kill feed and the game's centre messages; the engine picks
 * one by screen width.
 */
export type HudFonts = {
    credits: BitmapFont | null;
    console: (BitmapFont | null)[];
};
/**
 * Reads a font lump. Its pixels are palette indices; index 255 is empty. The
 * HUD font is shades of grey on black; the console font is a light fill with
 * a dark outline.
 */
export declare const parseBitmapFont: (wad: ArrayBuffer, name: string) => BitmapFont | null;
/** Loads the engine's fonts from the game files; a font the files lack is null. */
export declare const loadHudFonts: (file: (path: string) => Promise<ArrayBuffer | null>) => Promise<HudFonts>;
/**
 * The console font the engine uses on a screen this wide: the small one up to
 * 640, the large one from 1280.
 */
export declare const consoleFont: (fonts: HudFonts, screenWidth: number) => BitmapFont | null;
/** Width of one line of text in font pixels. */
export declare const textWidth: (font: BitmapFont, text: string) => number;
export type FontBlend = 'additive' | 'solid';
export type TextStyle = {
    color: readonly [number, number, number];
    /** Output pixels per font pixel. */
    scale: number;
    /** How the glyphs meet the picture behind them; additive by default. */
    blend?: FontBlend;
    /** 0 to 1; with additive blending this is the text's brightness. */
    alpha?: number;
    /** A black copy one font pixel down and right, under solid text (VGUI2's "dropshadow"). */
    shadow?: boolean;
};
/**
 * Draws one line of text with its top left corner at (x, y), in output
 * pixels, and returns the width drawn in output pixels.
 */
export declare const drawBitmapText: (context: HudContext, font: BitmapFont, text: string, x: number, y: number, style: TextStyle) => number;
/**
 * A font HUD text is drawn in, whichever kind it is: one of the game's bitmap
 * fonts, or a system font where the game itself uses one (CS 1.6 draws its
 * text through VGUI2 in Windows fonts). Sizes are in font pixels.
 */
export type TextFace = {
    height: number;
    width(text: string): number;
    /** Draws one line with its top left corner at (x, y) in output pixels; returns the width drawn there. */
    draw(context: HudContext, text: string, x: number, y: number, style: TextStyle): number;
};
export declare const bitmapFace: (font: BitmapFont) => TextFace;
/**
 * A system font as VGUI2 sets it: `tall` is the height of a line, of which the
 * letters' own size is about six sevenths. Letters advance by whole pixels,
 * as the game's do.
 */
export declare const systemFace: (family: string, tall: number, weight: number) => TextFace;
/**
 * The font server messages are drawn in: the game's own HUD font where the
 * game files have it and the game uses it (CS 1.3 and older), else the font
 * CS 1.6 names for them ("Legacy_CreditsFont" in TrackerScheme.res).
 */
export declare const hudMessageFace: (fonts: HudFonts, legacyGame: boolean) => TextFace;
/** How a game draws its console text: chat, kill feed names and centre messages. */
export type ConsoleText = {
    face: TextFace;
    blend: FontBlend;
    shadow: boolean;
    legacy: boolean;
};
/**
 * The console text of the game a recording is from. CS 1.3 and older draw the
 * bitmap console font, added to the picture; CS 1.6 draws "EngineFont" of
 * TrackerScheme.res, solid with a drop shadow. Null when a CS 1.3 recording's
 * game files have no console font.
 */
export declare const consoleText: (fonts: HudFonts, legacyGame: boolean, screenWidth: number) => ConsoleText | null;
export {};
