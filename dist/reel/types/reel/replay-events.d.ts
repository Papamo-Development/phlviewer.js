import type { ExtractedMatchEvents } from '../Replay/MatchEvents.ts';
import type { HighlightInput } from './highlight-picker.ts';
/**
 * Turns the parser's match events into highlight input. Round sizes come from
 * each player's last known side when the round started; spectators and
 * unassigned players are not counted.
 */
export declare const toHighlightInput: (extracted: ExtractedMatchEvents, replayLength: number) => HighlightInput;
/** Display name and entity slot of a player reference, from the parser's roster. */
export declare const describePlayer: (extracted: ExtractedMatchEvents, ref: string) => {
    name: string;
    slot: number | null;
};
