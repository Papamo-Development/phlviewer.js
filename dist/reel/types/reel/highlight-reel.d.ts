import { ReplaySession } from './replay-session.ts';
import { type ReelRosterPlayer } from './replay-events.ts';
import { type HighlightClip } from './highlight-picker.ts';
import { type GameFileSource } from './assets.ts';
import { type ReelText } from './text.ts';
import { type EndCard } from './end-card.ts';
import { type ServerHudRow } from './server-hud.ts';
import { type KillIcons } from './kill-icons.ts';
import { type TimelineData } from './timeline-data.ts';
export type ReelCamera = 'first' | 'third' | 'free';
/** Exact HUD values from outside the demo, such as an AMXX sidecar file. */
export type HudOverrides = Partial<{
    health: number;
    armor: number;
    helmet: boolean;
    money: number;
    clip: number;
    reserve: number;
}>;
export type ExportedSound = 'aac' | 'opus' | 'silent' | 'failed';
export type HighlightReelOptions = {
    /**
     * Values the HLTV demo does not carry (money, armor, exact ammo) for the
     * followed player at a demo time. Without it money and armor are hidden
     * and ammo is estimated from shots and reloads.
     */
    hudOverrides?: (demoTime: number) => HudOverrides | null;
    /**
     * The match server's money and armor log, matched to the demo through the
     * server clock it records. Used when `hudOverrides` is not given.
     */
    serverHud?: ServerHudRow[];
    /** The finished demo file. Leave out when `live` is given. */
    demo?: ArrayBuffer;
    /**
     * A session on a demo still being recorded (`ReplaySession.live()`), already
     * fed past its loading part and far enough that the roster has players.
     * Keep appending to it and call `refresh()` after each append that grew.
     */
    live?: ReplaySession;
    files: GameFileSource;
    /** Output size in pixels. Use 1920x1080 for landscape or 1080x1920 for phone video. */
    width: number;
    height: number;
    /** Player reference from the demo, such as `steam:7656…`; defaults to the match MVP. */
    player?: string;
    /**
     * Chooses who to follow from the demo's roster when `player` is not given,
     * for example the person watching. Returning nothing leaves it to the MVP.
     */
    pickPlayer?: (roster: ReelRosterPlayer[]) => string | null | undefined;
    maxClips?: number;
    watermark?: string;
    /**
     * Third-person to first-person weapon models, for weapons whose `v_` model
     * is not beside the `p_` model (skins and custom weapons). A match sidecar
     * file is the natural source.
     */
    viewModels?: Record<string, string>;
    /**
     * Which hand holds the weapon in the first-person picture: the viewer's own
     * `cl_righthand`. Right-handed, the game's default, when left out.
     */
    rightHanded?: boolean;
    /** Wording for clip titles and the timeline; English by default. */
    text?: ReelText;
    /** A closing card after the highlights: a logo with the player's name. */
    endCard?: EndCard;
};
export type ReelClip = HighlightClip & {
    /** Where the clip starts inside the reel, in seconds. */
    reelStart: number;
};
/**
 * A player's best plays from one demo, drawn first-person with a HUD into a
 * 2D canvas. The same frames feed live preview and MP4 export, so what the
 * player sees is what they download.
 */
export declare class HighlightReel {
    readonly canvas: HTMLCanvasElement;
    clips: ReelClip[];
    /** The reel's length: the clips, then the end card when there is one. */
    duration: number;
    /** Where the clips end and the end card starts, in reel seconds. */
    clipsLength: number;
    private endCard;
    /** The card as given, kept for a player whose reel has clips after one that had none. */
    private endCardAsked;
    /** The reel's last frame, behind the end card. */
    private endBackground;
    player: string;
    playerName: string;
    readonly missingTextures: string[];
    /** The map file path when it could not be loaded, otherwise null. */
    readonly missingMap: string | null;
    /** The HUD sprites: kill feed icons, HUD digits and icons, damage arcs. */
    readonly killIcons: KillIcons;
    /** The player's own radar; null when the game files have no radar sprite. */
    private readonly radarSprite;
    private readonly scopeArt;
    /** Every player's crosshair gap, which follows their shots and movement. */
    private readonly crosshairs;
    /** A recording of CS 1.3 or older, which draws its HUD text in bitmap fonts. */
    private readonly legacyGame;
    private readonly messageFace;
    /** How the recording's game draws chat and kill feed names; null when its font is missing. */
    private readonly consoleText;
    private readonly assets;
    private roundStarts;
    private roundLabels;
    private readonly text;
    private highlightInput;
    private hudOverrides;
    /** What `follow` needs to rebuild the clips and HUD numbers for another player. */
    private assistRows;
    private assistLookup;
    private armorLookup;
    private healthLookup;
    private refollow;
    /** Where the observer's HUD drew each player, in canvas pixels, for `playerAt`. */
    private rows;
    private ammo;
    private damageHits;
    private lastHealth;
    private readonly lastShotAt;
    private audioBuffer;
    private readonly session;
    private readonly scene;
    private readonly glCanvas;
    private readonly context;
    /** The followed player's slot at the moment on screen. */
    private followed;
    private seats;
    private readonly watermark;
    private currentClip;
    private cameraView;
    private planting;
    private lastDemoTime;
    /** Everyone in the demo this reel could follow instead, for a player list, on their team at the moment on screen. */
    get roster(): ReelRosterPlayer[];
    /** The followed player's slot at a demo time: it changes when they reconnect or a stand-in takes over. */
    private slotAt;
    /** Moves to the slot the followed player holds at a demo time. */
    private takeSeat;
    /** Points the server's money and armor at the followed player's slot. */
    private bindServerHud;
    private constructor();
    static create(options: HighlightReelOptions): Promise<HighlightReel>;
    /**
     * The reel's sound as one stereo buffer, built once: gunshots from weapon
     * events, the server's sounds (footsteps, hits, bomb), reloads and radio,
     * as heard by the followed player. Null when no sound could be made.
     */
    private sentencesFile;
    private sentences;
    /**
     * The game sound for any stretch of the match as heard by the followed
     * player, for playing from a spot outside the highlights. Sound that
     * started up to a second earlier rings in, and nothing fades at the end, so
     * consecutive stretches join up.
     */
    audioRange(start: number, end: number): Promise<AudioBuffer | null>;
    /**
     * Whether frames carry the clip's title card and the corner text (player,
     * clip and watermark). A page can turn them off for a clean picture; the
     * next frame drawn, and any video exported, follows it.
     */
    labels: boolean;
    /**
     * Where the camera sits: `first` in the followed player's eyes, `third`
     * behind them, `free` wherever the page moves it with `moveFreeCamera`.
     */
    get camera(): ReelCamera;
    set camera(camera: ReelCamera);
    /**
     * Whether the observer's HUD is drawn, in any camera: the score and round
     * clock, a radar and both teams. Off, the first- and third-person cameras
     * show the followed player's own HUD and the free camera shows none.
     */
    spectator: boolean;
    /**
     * Whether `follow` can switch players without building a new reel. False
     * when the page supplied its own HUD numbers for one player.
     */
    get canFollow(): boolean;
    /**
     * Follows another player from now on: the camera and HUD move to them and
     * the highlights become theirs. The camera kind stays; a free camera jumps
     * to behind the player and stays free. A ReelPlayer or timeline made for
     * the old player must be made again, since the clips changed.
     */
    follow(player: string): void;
    /** True while the demo is still being recorded and more of it can arrive. */
    get live(): boolean;
    /**
     * Takes in what a live demo's session has received since the reel was made
     * or last refreshed: new rounds, players and events, and the money and
     * armor rows when given. A timeline made earlier must be made again.
     */
    refresh(serverHud?: ServerHudRow[] | null): void;
    /** Recorded stats of every player at a demo time; unknown values stay absent. */
    private serverStatsAt;
    /**
     * The player whose row on the observer's HUD is at a canvas pixel of the
     * frame last drawn, as a reference for `follow`; null elsewhere.
     */
    playerAt(x: number, y: number): string | null;
    /**
     * Moves the free camera: `forward`, `right` and `up` in game units along
     * where it looks, `yaw` (right is positive) and `pitch` (down is positive)
     * in degrees. Draw a frame afterwards to see it while paused.
     */
    moveFreeCamera(move: {
        forward?: number;
        right?: number;
        up?: number;
        yaw?: number;
        pitch?: number;
    }): void;
    /**
     * Whether the followed player's teammates show through walls, with an
     * outline and their weapon, name and health above the head, as in the game.
     */
    get allies(): boolean;
    set allies(shown: boolean);
    /**
     * Which hand holds the weapon in the first-person picture, as the game's
     * `cl_righthand` sets it; the next frame drawn follows it.
     */
    get rightHanded(): boolean;
    set rightHanded(right: boolean);
    /** Sets or replaces the closing card, such as once a community logo has loaded; null removes it. */
    setEndCard(card: EndCard | null): void;
    /** The demo's length in seconds. */
    get matchLength(): number;
    audio(): Promise<AudioBuffer | null>;
    /** Bumped whenever the sound could not be mixed, so an export can tell that from a silent stretch. */
    private audioFailures;
    private audioFailed;
    /**
     * The sound of the last exported video: its codec, `silent` when nothing is
     * heard in that stretch, or `failed` when the sound could not be made and
     * the video went out without it. Null before the first export.
     */
    exportedSound: ExportedSound | null;
    private track;
    /** A health drop: point the damage arcs at the enemy most likely to have caused it. */
    private recordHit;
    /** The clip and demo time shown at `reelTime` seconds into the reel. */
    locate(reelTime: number): {
        index: number;
        demoTime: number;
    };
    /** Draws the reel at `reelTime`. Calls must move forward except to restart a clip. */
    drawAt(reelTime: number): Promise<void>;
    /** The round a demo time falls in, or the last one before it. */
    private roundAt;
    /**
     * Draws the followed player's view at any demo time, as when someone clicks
     * the match timeline outside the highlights. Inside a highlight it draws
     * that clip with its labels. Calls should move forward; a jump back or into
     * another round replays from the round start.
     */
    drawDemoTime(demoTime: number): Promise<void>;
    /** Match timeline data for the followed player: rounds, kills, deaths, bomb events and the reel's clips. */
    timeline(): TimelineData;
    private render;
    private lastDrawn;
    private readonly hudFlashes;
    /**
     * The moment on screen through the player's eyes, without any HUD: a picture
     * of the match for a card or a list. It is the same whichever camera is in
     * use, which stays as it is. Null before the first frame and while that
     * player is dead, when there is only the floor to see.
     */
    picture(width: number, height: number): HTMLCanvasElement | null;
    private pictureSeat;
    private newSeat;
    /** Whose ears the sound is heard through: the same player the picture shows. */
    private listeners;
    /** Everyone's state for the observer's HUD at a demo time. */
    private spectatorData;
    /**
     * Renders every frame at a fixed rate and encodes H.264 into an MP4 with
     * WebCodecs. Frames are drawn as fast as the machine allows, never dropped.
     */
    exportMp4(fps?: number, onProgress?: (fraction: number) => void, signal?: AbortSignal, 
    /** A stretch of the match in demo seconds to export instead of the highlights. */
    section?: {
        start: number;
        end: number;
    }): Promise<Blob>;
    dispose(): void;
}
