import { type RoundMvp } from './announcement.ts';
import type { HudText, ReplayState, WorldEffect } from '../Replay/ReplayState.ts';
import { type EntityTransform } from '../Replay/EntityTransform.ts';
import type { ExtractedMatchEvents } from '../Replay/MatchEvents.ts';
export { eyeHeight, viewPitchFromEntity } from './view-angles.ts';
import { type KnifeAttack } from './knife-attacks.ts';
import { type ComingBodySequence } from './body-scout.ts';
export type ReplayPlayerFrame = {
    entityIndex: number;
    name: string;
    /**
     * Player model name, such as `gign`: from userinfo, or else from the
     * entity's model folder. 1.6 Competitive characters, which the server sets
     * on the entity and not in userinfo, give `player_ct` or `player_t`.
     */
    model: string;
    /** The body model's path, such as `models/player/gign/gign.mdl`; null when unknown. */
    modelPath: string | null;
    transform: EntityTransform;
    /** Raw entity state: sequence, frame, gaitsequence, weaponmodel, solid, usehull… */
    entity: any;
    /** Third-person weapon model path, such as `models/p_ak47.mdl`. */
    weaponModel: string | null;
    /** When the player last changed weapon, or null when the recording has not said. */
    weaponSince: number | null;
    alive: boolean;
    /**
     * The player's field of view in degrees: 90, or less while they look
     * through a scope (40 and 10 for the AWP). Worked out from the zoom sound
     * and the shots, since a recording does not carry it.
     */
    fov: number;
};
/** A weapon event: the client plays the shot sound and effects from it. */
export type ReplayShot = {
    entityIndex: number;
    /** Event script name, such as `ak47` for `events/ak47.sc`. */
    weapon: string;
    /** Event parameters: bparam1, bparam2, iparam1… */
    args: Record<string, any>;
};
/** A sound the server sent, or a sound command; times are demo times. */
export type ReplaySoundMessage = {
    kind: 'sound';
    time: number;
    /** Path below `sound/`, such as `player/pl_step1.wav`. */
    name: string;
    volume: number;
    attenuation: number;
    channel: number;
    entityIndex: number;
    origin: [number, number, number];
    pitch: number;
    stop: boolean;
}
/** `play`/`spk` commands and SendAudio radio sentences, heard by everyone. */
 | {
    kind: 'local';
    time: number;
    name: string;
    volume: number;
} | {
    kind: 'sentence';
    time: number;
    sentence: string;
    entityIndex: number;
    pitch: number;
};
/** A world object with a model of its own: a thrown grenade, a dropped weapon, the bomb. */
export type ReplayObjectFrame = {
    entityIndex: number;
    /** Its model path, such as `models/w_hegrenade.mdl`. */
    model: string;
    transform: EntityTransform;
    entity: any;
};
/** World models drawn besides the players: `models/w_*.mdl`, as the game names them. */
/** The longest effect: a smoke cloud lasts about 18 seconds in CS 1.6. */
export declare const EFFECT_MEMORY = 20;
export type ReplayFrameSample = {
    time: number;
    players: ReplayPlayerFrame[];
    objects: ReplayObjectFrame[];
    /**
     * Grenade effects that began since the previous sample. After a seek, also
     * those that began up to `EFFECT_MEMORY` seconds before, since a smoke
     * cloud is still there.
     */
    effects: WorldEffect[];
    /** Entity indices that fired a weapon since the previous sample. */
    shooters: number[];
    /** The weapon events behind `shooters`. */
    shots: ReplayShot[];
    /** Knife animations inferred from the server's recorded attack sounds. */
    knifeAttacks: KnifeAttack[];
    /** Body animations that start within the next moments, oldest first; see `BodyScout`. */
    comingBodies: ComingBodySequence[];
    deathNotices: ReplayState['deathNotices'];
    /** Chat lines still on the screen, oldest first. */
    chatMessages: ReplayState['chatMessages'];
    /** The game's message in the middle of the screen, such as "Terrorists Win!"; null when there is none. */
    announcement: ReplayState['hudMessages'][number] | null;
    /** The server's messages on the HUD at this time, one per channel. */
    hudTexts: HudText[];
    /** The round's winner and MVP while the server's message is up. */
    roundMvp: (RoundMvp & {
        expiresAt: number;
        channel: number;
    }) | null;
    hud: {
        /** Health by player index; players with no message yet are missing. */
        health: Record<number, number>;
        scores: {
            ct: number;
            terrorist: number;
        };
        /** Seconds left on the round (or freeze time) clock; null before the first. */
        roundTimeLeft: number | null;
        bombPlanted: boolean;
    };
};
/**
 * Plays a parsed demo forward in time. Seeking restores the nearest ten-second
 * chunk snapshot and replays frames up to the target, so a clip can start
 * anywhere without decoding the whole match again.
 */
export declare class ReplaySession {
    /** The first map's name; empty until a live demo's loading part has arrived. */
    get mapName(): string;
    /** The demo's network protocol: 45 for CS 1.3, 47 and 48 for CS 1.6; 0 when unknown. */
    netProtocol: number;
    /** Seconds that can be played; grows while a live demo is still arriving. */
    get length(): number;
    get matchEvents(): ExtractedMatchEvents;
    private stream;
    private readonly parsed;
    private state;
    private sampler;
    private mapIndex;
    private seenWeaponEvents;
    private seenEffects;
    /**
     * User message definitions for decoding. Object.assign keeps the named
     * `maxPlayers` and `isHltv` entries that an array spread would drop.
     */
    private readonly customMessages;
    private soundRecorder;
    private readonly knifeAttacks;
    private scout;
    private constructor();
    static fromBuffer(buffer: ArrayBuffer): ReplaySession;
    /**
     * A session on a demo that is still being recorded. It is empty until
     * `append` has delivered the loading part (`mapName` is then set), and
     * `length` grows as later bytes arrive.
     */
    static live(): ReplaySession;
    /**
     * Adds the next bytes of a live demo, in any split. Returns true when more
     * of the match became playable.
     */
    append(bytes: Uint8Array): boolean;
    /** How many bytes of a live demo have arrived; the next request starts here. */
    get byteLength(): number;
    /** False while a live demo is still being recorded. */
    get complete(): boolean;
    /** Every model the demo's current map precached, as the server named them. */
    get modelNames(): string[];
    /** The model of an entity attached to `player`, when it is a weapon model. The demo does not always carry the entity's move type, so the attachment alone decides. */
    private carriedModel;
    private shotsBySlot;
    private shotsRead;
    private skins;
    /**
     * The weapon model of a player whose gun the recording left out. A snapshot
     * holds at most 256 entities, so on a map with many props the entity that
     * carries a skin does not fit; the player's pose and shots still tell.
     */
    private missingModel;
    private readonly lastMissing;
    private deaths;
    private deathsOf;
    private get resources();
    private decode;
    /**
     * Collects sound messages from every frame decoded until `stop()` is
     * called; `messages` grows as frames decode. Frames decode a little ahead
     * of `sample()`, so take them by time.
     */
    recordSounds(): {
        messages: readonly ReplaySoundMessage[];
        stop: () => void;
    };
    private collectSounds;
    seek(time: number): void;
    /** Samples the replay at `time`; times must not go backwards without a seek. */
    sample(time: number): ReplayFrameSample;
}
