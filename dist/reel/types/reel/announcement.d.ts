import type { HudContext } from './reel-hud.ts';
/**
 * The game's message in the middle of the screen, as the engine draws it: its
 * own font (Verdana with a drop shadow, "EngineFont" in TrackerScheme.res) in
 * the default `con_color`, 35 % down the screen.
 */
export declare const drawAnnouncement: (context: HudContext, width: number, height: number, text: string, secondsLeft: number) => void;
/** A round's winner and best player, as the match server announces them. */
export type RoundMvp = {
    side: 'ct' | 'terrorist';
    player: string;
    /** What they earned it for, such as "Pain Train - damage". */
    award: string;
    value: number;
};
/** Reads the server's three-line message; null for any other text on the HUD. */
export declare const parseRoundMvp: (text: string) => RoundMvp | null;
/** The message in English, as the server words it. */
export declare const roundMvpLines: (mvp: RoundMvp) => string[];
/**
 * The round's MVP where the server puts it, 23 % down the screen, in its
 * colour and the font the game uses for server messages ("Legacy_CreditsFont").
 */
export declare const drawRoundMvp: (context: HudContext, width: number, height: number, lines: string[], secondsLeft: number) => void;
