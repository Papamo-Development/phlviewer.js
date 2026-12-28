import type { HudContext } from './reel-hud.ts';
import type { KillIcons } from './kill-icons.ts';
import { type Radar } from './radar.ts';
export type SpectatorTeam = 'ct' | 'terrorist';
export type SpectatorPlayer = {
    /** Reference to follow this player with; null when the demo does not identify them. */
    ref: string | null;
    name: string;
    team: SpectatorTeam;
    alive: boolean;
    /** 0–100; null when the demo does not say. */
    health: number | null;
    /** 0–100; absent when no server HUD log was recorded. */
    armor?: number | null;
    kills: number;
    deaths: number;
    /** Null when the match server recorded no assists. */
    assists: number | null;
    /** HUD sprite name of the held weapon, such as `d_ak47`. */
    icon: string | null;
    followed: boolean;
    /** World position and facing, for the radar; null while not in the demo frame. */
    position: {
        x: number;
        y: number;
        yaw: number;
    } | null;
};
/** Where a player's row was drawn, so a page can tell which one was clicked. */
export type SpectatorRow = {
    ref: string;
    x: number;
    y: number;
    width: number;
    height: number;
};
export type SpectatorHudData = {
    /** Playback time, so the low-health blink also pauses, seeks and exports correctly. */
    time?: number;
    players: readonly SpectatorPlayer[];
    score: {
        ct: number;
        terrorist: number;
    };
    /** The round's number as counted for the match; null outside a round. */
    round: number | null;
    /** Seconds left in the round; null when unknown. */
    timeLeft: number | null;
    bombPlanted: boolean;
    /** Text for the round line, such as "Round 5". */
    roundText: string;
    /** False in a free camera, where nobody is being watched. */
    showFollowed: boolean;
};
/**
 * The observer's HUD, as match broadcasts show it: the score and round clock
 * on top, a radar, both teams down the sides with health, kills, deaths and
 * weapon, and the watched player's name and health at the bottom.
 */
export declare const drawSpectatorHud: (context: HudContext, width: number, height: number, data: SpectatorHudData, icons: KillIcons, radar: Radar | null) => SpectatorRow[];
