import type { ConsoleText } from './hud-font.ts';
import type { HudContext } from './reel-hud.ts';
/**
 * The game's message in the middle of the screen, as the engine draws it: its
 * own font (Verdana with a drop shadow, "EngineFont" in TrackerScheme.res) in
 * the default `con_color`, 35 % down the screen.
 */
export declare const drawAnnouncement: (context: HudContext, width: number, height: number, text: string, secondsLeft: number, 
/** The console text of a game that prints the message itself in its console font (CS 1.3 and older). */
consoleText?: ConsoleText | null) => void;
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
/** The message in English, with the winning side spelled out. */
export declare const roundMvpLines: (mvp: RoundMvp) => string[];
