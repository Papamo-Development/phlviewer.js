/**
 * Picks the best plays of a match from its demo events.
 *
 * A candidate is a run of kills by one player inside one round. Each candidate
 * is scored, trimmed to a clip window, and the best non-overlapping clips are
 * returned in match order. The weights are a first guess meant to be tuned
 * against real matches; keep them here so tests pin their effect.
 */
export type HighlightTeam = 'ct' | 'terrorist';
export type HighlightKill = {
    time: number;
    round: number;
    killer: string | null;
    victim: string;
    killerTeam: HighlightTeam | null;
    victimTeam: HighlightTeam | null;
    weapon: string;
    headshot: boolean;
    teamKill: boolean;
    suicide: boolean;
    world: boolean;
};
export type HighlightRound = {
    round: number;
    startTime: number;
    endTime: number;
    winner: HighlightTeam | null;
    /** Players on each side when the round started. */
    sizes: Record<HighlightTeam, number>;
    /** Rounds both teams had won when this one started; missing when the demo has no score. */
    played?: number;
};
export type HighlightInput = {
    kills: HighlightKill[];
    rounds: HighlightRound[];
};
export type HighlightTag = 'ace' | '4k' | '3k' | '2k' | 'clutch' | 'knife' | 'headshots' | 'opening';
export type HighlightClip = {
    player: string;
    round: number;
    startTime: number;
    endTime: number;
    killTimes: number[];
    score: number;
    tags: HighlightTag[];
    /** Enemies alive when a won clutch started; 0 when it was not a clutch. */
    clutchAgainst: number;
};
export declare const HIGHLIGHT_WEIGHTS: {
    kill: number;
    headshot: number;
    knife: number;
    opening: number;
    roundWinning: number;
    quickFollowUp: number;
    clutchPerEnemy: number;
    multiKill: Record<number, number>;
};
/** Seconds shown before the first and after the last kill of a clip. */
export declare const CLIP_LEAD_IN = 4;
export declare const CLIP_LEAD_OUT = 2;
/** Longest stretch between the first and last kill kept in one clip. */
export declare const MAX_KILL_SPAN = 14;
/** Every player's best kill run of each round, as a scored clip. */
export declare const findHighlightCandidates: (input: HighlightInput) => HighlightClip[];
/** The player whose candidates add up to the highest score. */
export declare const pickMatchMvp: (candidates: HighlightClip[]) => string | null;
/** Up to `limit` of a player's best clips that do not overlap, in match order. */
export declare const pickPlayerHighlights: (candidates: HighlightClip[], player: string, limit?: number) => HighlightClip[];
