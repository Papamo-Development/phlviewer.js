export type MatchTeam = 'ct' | 'terrorist' | null;
export type MatchPlayer = {
    ref: string;
    steamId64: string | null;
    userIds: number[];
    slots: number[];
    names: string[];
    models: string[];
    teams: Exclude<MatchTeam, null>[];
};
type MatchEventBase = {
    time: number;
    tick: number;
    mapIndex: number;
};
export type MapStartEvent = MatchEventBase & {
    type: 'map-start';
    mapName: string;
};
export type PlayerUpdateEvent = MatchEventBase & {
    type: 'player-update';
    player: string;
    slot: number;
    steamId64: string | null;
    userId: number | null;
    name: string;
    model: string;
    team: MatchTeam;
};
export type RoundStartEvent = MatchEventBase & {
    type: 'round-start';
    round: number;
};
export type RoundEndEvent = MatchEventBase & {
    type: 'round-end';
    round: number;
    winner: MatchTeam;
    reason: string;
};
export type ObjectiveEvent = MatchEventBase & {
    type: 'objective';
    round: number;
    objective: 'bomb-planted' | 'bomb-defused' | 'bomb-exploded';
};
export type KillEvent = MatchEventBase & {
    type: 'kill';
    round: number;
    killer: string | null;
    victim: string;
    killerSlot: number;
    victimSlot: number;
    killerName: string;
    victimName: string;
    killerTeam: MatchTeam;
    victimTeam: MatchTeam;
    weapon: string;
    headshot: boolean;
    teamKill: boolean;
    suicide: boolean;
    world: boolean;
};
export type MatchEvent = MapStartEvent | PlayerUpdateEvent | RoundStartEvent | RoundEndEvent | ObjectiveEvent | KillEvent;
export type ExtractedMatchEvents = {
    players: MatchPlayer[];
    events: MatchEvent[];
    warnings: string[];
};
export declare class MatchEventExtractor {
    private events;
    private players;
    private slots;
    private fallbackPlayer;
    private mapIndex;
    private round;
    private roundStarted;
    private pendingRound;
    private lastRoundTime;
    private lastRoundStartTime;
    private deathMessageCount;
    private roundStartDeaths;
    observe(frame: any, replayPlayers: any[], mapIndex: number, mapName: string): void;
    finish(): ExtractedMatchEvents;
    private startMap;
    private startRound;
    private ensureRound;
    private synchronizePlayers;
    private observeDeath;
}
export {};
