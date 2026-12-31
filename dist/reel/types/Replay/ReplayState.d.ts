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
/**
 * A server message drawn on the HUD (TE_TEXTMESSAGE, the `hudmessage` of
 * server plugins), with everything the game needs to draw it.
 */
export type HudText = {
    channel: number;
    text: string;
    startedAt: number;
    expiresAt: number;
    /** Place on the screen from 0 to 1; -1 is centred, other negatives count from the far edge. */
    x: number;
    y: number;
    /** 0 fades in and out, 1 also flickers, 2 writes the text out letter by letter. */
    effect: number;
    color: [number, number, number];
    /** The flicker's colour, or the colour of the letter being written. */
    effectColor: [number, number, number];
    /** Seconds; with effect 2 the fade-in is per letter. */
    fadeIn: number;
    hold: number;
    fadeOut: number;
    effectTime: number;
};
export type HudMessage = {
    /** The game's own name for the message, such as `#CTs_Win`, or plain text. */
    token: string;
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
export type WorldEffect = {
    kind: 'sprite';
    time: number;
    position: number[];
    sprite: string;
    scale: number;
    frameRate: number;
    additive: boolean;
} | {
    kind: 'flashbang' | 'smoke-grenade';
    time: number;
    position: number[];
}
/**
 * TE_FIREFIELD: `count` sprites scattered in a cube of half-size `radius`
 * (flat when `flags` has 16, TEFIRE_FLAG_PLANAR), each living `life` seconds.
 * The 1.6 Competitive plugin builds its smoke grenade cloud from these.
 */
/**
 * TE_BLOODSPRITE: a hit on a player. `spray` plays once at the wound and
 * `amount` (about a tenth of the damage) sets its size and how many `drop`
 * sprites fall from it. `color` is an index into the game palette.
 */
 | {
    kind: 'blood';
    time: number;
    position: number[];
    spray: string;
    drop: string;
    color: number;
    amount: number;
}
/**
 * TE_GLOWSPRITE: a light that shows for `life` seconds and then fades, such
 * as the red flash of a planted bomb. `brightness` runs from 0 to 1.
 */
 | {
    kind: 'glow';
    time: number;
    position: number[];
    sprite: string;
    scale: number;
    life: number;
    brightness: number;
} | {
    kind: 'field';
    time: number;
    position: number[];
    sprite: string;
    radius: number;
    count: number;
    flags: number;
    life: number;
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
    /** The server's text on the HUD (TE_TEXTMESSAGE) by channel; a new one replaces the last. */
    hudTexts: Record<number, HudText>;
    brokenBrushPositions: number[][];
    effects: WorldEffect[];
    /**
     * The last drawn state of each dead player, by slot. The server stops
     * sending a dead player a few seconds after the death, while the game keeps
     * the body on the ground until the next round.
     */
    corpses: any[];
    lastRoundTime: number | null;
    lastRoundTimeAt: number;
    maxPlayers: number;
    entityBaselines: any[];
    hud: HudState;
    /** When each player last changed weapon, by player index. */
    weaponSince: Array<number | null | undefined>;
    constructor(obj?: any | null);
    private addRadioMessage;
    private getWeaponName;
    private resumeReadyZooms;
    private handleBoltActionShot;
    /** A smoke grenade going off: the client builds the cloud from this event alone. */
    private noteSmokeGrenade;
    /** When an event happened, its weapon (`ak47` for `events/ak47.sc`) and the entity that fired. */
    private describeShot;
    private handleWeaponEvent;
    feedFrame(frame: any, modelResources?: any[], soundResources?: any[], eventResources?: any[]): void;
    clone(): ReplayState;
}
export {};
