import type { ExtractedMatchEvents } from '../Replay/MatchEvents.ts';
/** The slot a player holds from `time` on; null once they left it. */
export type SeatChange = {
    time: number;
    slot: number | null;
};
/**
 * Which slot a player was in through the match. Someone who reconnects, or
 * whose place a stand-in bot takes, moves to another slot, and the old one can
 * go to somebody else.
 */
export declare const seatChanges: (extracted: ExtractedMatchEvents, ref: string) => SeatChange[];
/** The slot at a demo time; while the player is in none, the last one they had, or else their first. */
export declare const seatAt: (changes: readonly SeatChange[], time: number) => number | null;
