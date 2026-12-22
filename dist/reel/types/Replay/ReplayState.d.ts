export type DeathNotice = {
    killerIndex: number;
    victimIndex: number;
    killerName: string;
    victimName: string;
    killerTeam: 'ct' | 'terrorist' | null;
    victimTeam: 'ct' | 'terrorist' | null;
    weapon: string;
    headshot: boolean;
    teamKill: boolean;
    expiresAt: number;
};
export type ChatMessage = {
    senderIndex: number;
    senderName: string;
    senderTeam: DeathNotice['killerTeam'];
    text: string;
    expiresAt: number;
};
export type HudMessage = {
    text: string;
    expiresAt: number;
};
type ZoomResume = {
    fov: number;
    readyAt: number;
    weapon: string;
};
/** What a spectator's HUD can know from an HLTV demo. */
export type HudState = {
    /** Health by player index, from the `HLTV` message (health | 0x80). */
    health: Record<number, number>;
    scores: {
        ct: number;
        terrorist: number;
    };
    bombPlantedAt: number | null;
};
export declare class ReplayState {
    cameraPos: any[];
    cameraRot: any[];
    cameraFov: number;
    entities: any[];
    playerFovs: number[];
    playerZoomResumes: Array<ZoomResume | undefined>;
    players: any[];
    decals: any[];
    weaponEvents: any[];
    deathNotices: DeathNotice[];
    chatMessages: ChatMessage[];
    hudMessages: HudMessage[];
    brokenBrushPositions: number[][];
    lastRoundTime: number | null;
    lastRoundTimeAt: number;
    maxPlayers: number;
    entityBaselines: any[];
    hud: HudState;
    constructor(obj?: any | null);
    private addRadioMessage;
    private getWeaponName;
    private resumeReadyZooms;
    private handleBoltActionShot;
    private handleWeaponEvent;
    feedFrame(frame: any, modelResources?: any[], soundResources?: any[], eventResources?: any[]): void;
    clone(): ReplayState;
}
export {};
