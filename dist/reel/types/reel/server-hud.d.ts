import type { ServerClockSample } from '../Replay/MatchEvents.ts';
import type { HudOverrides } from './highlight-reel.ts';
/**
 * One line of the match server's HUD log: a player's money and armor at a
 * server game time, written whenever either changes. HLTV demos carry neither.
 */
export type ServerHudRow = {
    /** `get_gametime()` on the match server. */
    time: number;
    /** The player's entity index, the same slot the demo uses. */
    slot: number;
    money: number;
    armor: number;
    helmet: boolean;
    /** Assists so far in the match; null in logs written before the server recorded them. */
    assists: number | null;
    /**
     * Health, for a game whose recording does not carry it (CS 1.3); null in
     * logs written before the server recorded it.
     */
    health: number | null;
};
/**
 * Reads the log: one row per line, tab-separated
 * `time slot money armor helmet [assists [health]]`. Lines that do not parse are skipped.
 */
export declare const parseServerHudLog: (text: string) => ServerHudRow[];
/**
 * The demo time of a server game time. The two clocks drift apart by a few
 * percent over a match, so this interpolates between the nearest samples
 * instead of using one offset. Null when the time is outside the demo.
 */
export declare const demoTimeOfServerTime: (clock: ServerClockSample[], serverTime: number) => number | null;
/**
 * HUD values for one player from the server log: the last row at or before
 * each demo time. Null before the player's first row.
 */
export declare const serverHudOverrides: (rows: ServerHudRow[], clock: ServerClockSample[], slot: number) => ((demoTime: number) => HudOverrides | null) | null;
/** Every slot's recorded armor at a playback time. */
export declare const serverArmor: (rows: ServerHudRow[], clock: ServerClockSample[]) => ((demoTime: number) => Map<number, number>) | null;
/** Every slot's recorded health at a playback time; null when the log has none (an older match). */
export declare const serverHealth: (rows: ServerHudRow[], clock: ServerClockSample[]) => ((demoTime: number) => Map<number, number>) | null;
/**
 * Every player's assists at a demo time, from the server log: a kill message
 * names no assister, so the demo alone cannot tell. Null when the log has no
 * assists (an older match, or a server that does not record them).
 */
export declare const serverAssists: (rows: ServerHudRow[], clock: ServerClockSample[]) => ((demoTime: number) => Map<number, number>) | null;
