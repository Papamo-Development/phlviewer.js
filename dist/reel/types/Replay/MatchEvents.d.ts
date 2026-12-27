export type MatchTeam = 'ct' | 'terrorist' | null;
export type MatchPlayer = {
    ref: string;
    steamId64: string | null;
    userIds: number[];
    slots: number[];
    names: string[];
    models: string[];
    teams: Exclude<MatchTeam, null>[];
    /** Other references that turned out to be this player, such as a stand-in bot's. */
    aliases?: string[];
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
/**
 * The game server's clock (`svc_time`, the AMX Mod X `get_gametime()`) at a
 * demo time. Data the server logs by game time lines up with the demo through it.
 */
export type ServerClockSample = {
    mapIndex: number;
    demoTime: number;
    serverTime: number;
};
/** The score from a demo time on, as the server sent it; recorded when it changes. */
export type ScoreSample = {
    mapIndex: number;
    time: number;
    ct: number;
    terrorist: number;
};
export type ExtractedMatchEvents = {
    players: MatchPlayer[];
    events: MatchEvent[];
    warnings: string[];
    /** About one sample a second, plus one at every jump of the server clock. */
    clock?: ServerClockSample[];
    scores?: ScoreSample[];
};
export declare class MatchEventExtractor {
    private events;
    private players;
    private slots;
    private fallbackPlayer;
    /** The team the server last named for each slot. */
    private slotTeams;
    /** A reconnect's new reference, mapped to the player it continues. */
    private returned;
    private mapIndex;
    private round;
    private roundStarted;
    private pendingRound;
    private lastRoundTime;
    private lastRoundStartTime;
    private deathMessageCount;
    private roundStartDeaths;
    private clock;
    private scores;
    private previousClock;
    observe(frame: any, replayPlayers: any[], mapIndex: number, mapName: string): void;
    finish(): ExtractedMatchEvents;
    /**
     * References that belong to one player, each mapped to the one to keep. The
     * server adds its bots under a temporary name and names them after, and adds
     * them again when the warmup ends, so who a reference is shows only in the
     * name it settled on. Records under one name are one player unless they
     * played at the same time. A stand-in bot ("name [sub]") is the player whose
     * place it keeps, even while both are on the server for a moment.
     */
    private samePlayers;
    /** The team of a player slot: what the server said, or else what the player's model shows. */
    private teamOf;
    private noteClock;
    private noteScore;
    private startMap;
    private startRound;
    private ensureRound;
    private synchronizePlayers;
    /**
     * A player without a Steam identity (CS 1.3, bots) gets a new user id each
     * time they connect, so someone who reconnects would count as a new player.
     * A new reference whose name belongs to a player who holds no slot any more
     * is that player coming back. Two people playing at once under one name stay
     * apart, because the first still holds a slot.
     */
    private returningPlayer;
    private observeDeath;
}
export {};
