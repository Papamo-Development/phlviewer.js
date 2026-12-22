export type HighlightPlayer = {
    id: string;
    name: string;
    killCount: number;
};
export type HighlightKill = {
    playerId: string;
    killerIndex: number;
    victimIndex: number;
    time: number;
    tick: number;
    mapIndex: number;
    round: number;
    weapon: string;
    headshot: boolean;
};
export type HighlightRound = {
    mapIndex: number;
    round: number;
    startTime: number;
    endTime: number;
};
export type ReplayHighlights = {
    players: HighlightPlayer[];
    kills: HighlightKill[];
    rounds: HighlightRound[];
};
export type SlowMotionOptions = {
    enabled: boolean;
    speed: number;
    beforeSeconds: number;
    afterSeconds: number;
};
export type HighlightOptions = {
    preRollSeconds: number;
    postRollSeconds: number;
    fastForwardAfterSeconds: number;
    fastForwardSpeed: number;
    fadeJumpAfterSeconds: number;
    fadeSeconds: number;
    slowMotion: SlowMotionOptions;
};
export type HighlightClip = {
    playerId: string;
    entityIndex: number;
    mapIndex: number;
    round: number;
    startTime: number;
    endTime: number;
    killTimes: number[];
};
export type HighlightGapAction = {
    kind: 'complete';
} | {
    kind: 'jump';
} | {
    kind: 'play';
    speed: number;
};
export declare const getHighlightPlayerId: (highlights: ReplayHighlights, entityIndex: number | null, replayPlayer: {
    userId?: unknown;
    name?: unknown;
    "*sid"?: unknown;
} | null | undefined, currentTime: number) => string | null;
export declare class HighlightAnalyzer {
    private kills;
    private playerKills;
    private rounds;
    private mapIndex;
    private round;
    private lastRoundTime;
    private lastRoundStartTime;
    private pendingRound;
    observe(frame: any, players: any[], mapIndex: number): void;
    finish(length: number): ReplayHighlights;
    private closeRound;
    private startRound;
}
export declare const buildHighlightClips: (analysis: ReplayHighlights, selectedPlayerId: string, options: HighlightOptions) => HighlightClip[];
export declare const getHighlightGapAction: (clip: HighlightClip, next: HighlightClip | undefined, options: HighlightOptions) => HighlightGapAction;
export declare const getHighlightSpeed: (time: number, clip: HighlightClip, options: HighlightOptions) => number;
