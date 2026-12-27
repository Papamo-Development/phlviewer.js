import type { ExtractedMatchEvents } from '../Replay/MatchEvents.ts';
import type { HighlightInput } from './highlight-picker.ts';
/**
 * Turns the parser's match events into highlight input. Round sizes come from
 * each player's last known side when the round started; spectators and
 * unassigned players are not counted.
 */
export declare const toHighlightInput: (extracted: ExtractedMatchEvents, replayLength: number) => HighlightInput;
/** The reference a player goes by now, for one they had before they were recognised. */
export declare const currentRef: (extracted: ExtractedMatchEvents, ref: string) => string;
export declare const describePlayer: (extracted: ExtractedMatchEvents, ref: string) => {
    name: string;
    slot: number | null;
};
/** A player a reel can follow, for a page's player list. */
export type ReelRosterPlayer = {
    /** Reference to pass as the reel's `player`. */
    ref: string;
    /** The name the player ended the match with. */
    name: string;
    /** Every name the player used, such as a Steam name and an account name. */
    names: string[];
    steamId64: string | null;
    team: 'ct' | 'terrorist' | null;
    /** Named like a stock bot ("BOT ..."); servers that give bots plain names are not detected. */
    bot: boolean;
};
/** Everyone who held a player slot with a name, in roster order, on their team at `time` (the end when not given). */
export declare const reelRoster: (extracted: ExtractedMatchEvents, time?: number) => ReelRosterPlayer[];
/**
 * Who to follow when nobody was asked for and the match has no MVP: a player
 * with a Steam identity, then anyone not named like a bot, then anyone.
 */
export declare const defaultReelPlayer: (roster: readonly ReelRosterPlayer[]) => string | null;
/**
 * The roster player known by one of `names` (an account or in-game name),
 * ignoring case; the first name that matches anyone wins. A name also matches
 * behind a clan tag, as in "[TAG] name".
 */
export declare const findReelPlayer: (roster: readonly ReelRosterPlayer[], names: readonly string[]) => string | null;
