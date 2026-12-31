import type { ModelAnimations } from './reel-audio.ts';
import * as THREE from 'three';
import type { Bsp } from '../Bsp.ts';
import { type Radar } from './radar.ts';
import type { AllyTag } from './ally-tags.ts';
import { ReelAssets } from './assets.ts';
import { type ReplayFrameSample } from './replay-session.ts';
/**
 * GoldSrc draws a 90 degree horizontal field of view at 4:3. Keeping that
 * vertical angle for every output shape shows more to the sides in 16:9 and
 * keeps a 9:16 phone video from zooming in.
 */
export declare const VERTICAL_FOV: number;
/** At this field of view or less the player looks through a sniper scope and the game hides the gun. */
export declare const SCOPE_FOV = 40;
/** The field of view a first-person picture of `player` is drawn with: narrower while they zoom. */
export declare const viewFov: (player: {
    alive: boolean;
    fov: number;
} | undefined) => number;
export type CameraMode = 'first' | 'third' | 'free';
/**
 * Draws a replay sample from a followed player's eyes: the lightmapped world,
 * every other player with their weapon, and the followed player's view model
 * on top. It owns no timing; callers sample the replay and pass the result.
 */
export declare class ReelScene {
    readonly renderer: THREE.WebGLRenderer;
    private readonly assets;
    private readonly world;
    private readonly camera;
    private readonly skyScene;
    private readonly skyCamera;
    private readonly viewScene;
    private readonly viewCamera;
    private readonly players;
    /** Thrown grenades, dropped weapons and the bomb, by entity index. */
    private readonly objects;
    private readonly pendingObjects;
    private effects;
    /** The map's geometry alone, for line-of-sight tests. */
    private mapGroup;
    private holes;
    private readonly raycaster;
    private readonly pending;
    private viewModel;
    private lightPoint;
    private readonly xray;
    private mode;
    private readonly free;
    private freePlaced;
    private freeJump;
    private rendered;
    private radarMap;
    /** Whether teammates show through walls with an outline and a label. */
    allies: boolean;
    private lastShot;
    private lastFollowedSequence;
    private readonly flashes;
    private readonly viewModelMap;
    private readonly precachedModels;
    /** Resolved first-person model per weapon model; null when none exists. */
    private readonly viewModelPaths;
    private readonly resolvedViewModels;
    /** One instance per first-person model, so switching weapons back is immediate. */
    private readonly viewAttachments;
    private readonly readyViewAttachments;
    constructor(canvas: HTMLCanvasElement | OffscreenCanvas, width: number, height: number, assets: ReelAssets, viewModels?: ReadonlyMap<string, string>, precachedModels?: readonly string[]);
    resize(width: number, height: number): void;
    /**
     * Which hand holds the weapon in the first-person picture. The game's view
     * models are built left-handed, and the game mirrors them for a right-handed
     * player (`cl_righthand 1`, its default); so does this.
     */
    get rightHanded(): boolean;
    set rightHanded(right: boolean);
    private viewRightHanded;
    /** The view model's projection, flipped left to right for a right-handed player. */
    private projectViewModel;
    /** True for a demo recorded before CS 1.6, whose player sequences are numbered without the shield ones. */
    legacySequences: boolean;
    private readonly sequenceLabels;
    /** The model's own index of the sequence the demo names for a player. */
    private bodySequence;
    /** The label of a player's model sequence, or '' before the model has loaded. */
    sequenceLabel(entityIndex: number, sequence: number): string;
    private readonly modelSequences;
    private sequencesOf;
    /** Model animations for the reload sounds: the same ones the picture shows. */
    readonly animations: ModelAnimations;
    /** Sets the sky box drawn behind the world, from `buildSky`. */
    setSky(sky: THREE.Group | null): void;
    /** Builds the map; returns texture names no WAD provided. */
    setMap(bsp: Bsp, wads: ArrayBuffer[]): string[];
    /** Notes a sample's shots for the bullet holes they leave. */
    addShots(sample: ReplayFrameSample): void;
    /** Forgets every bullet hole: another round, or a jump in time that notes them again. */
    clearHoles(): void;
    /** Makes the holes of all the shots noted, at once. */
    placeHoles(): void;
    /** Loads every model the sample needs. Draw calls before it finish skip what is missing. */
    prepare(sample: ReplayFrameSample, followed: number): Promise<void>;
    /** Finds the first-person model for a weapon model, trying each candidate in order. */
    resolveViewModel(weaponModel: string): Promise<string | null>;
    private ensureObject;
    private drawObjects;
    private ensurePlayer;
    private viewAttachment;
    private attach;
    private updateWeapon;
    private drawPlayers;
    private updateViewModel;
    /** How white a flashbang has turned the followed player's screen at `time`: 0 to 1. */
    whiteout(time: number): number;
    /** How long the followed player stays blinded after `time`, if they are. */
    blindness(time: number): {
        remaining: number;
        total: number;
    } | null;
    private worldEffects;
    /** Distance and facing from the camera to `point`, or null when a wall is in the way. */
    private view;
    /** Draws the sample as seen by entity `followed`. `dt` is the time since the last draw. */
    render(sample: ReplayFrameSample, followed: number, dt: number): void;
    /**
     * Draws the moment last rendered once more through the eyes of `followed`,
     * whatever the camera is; the next `render` is as it would have been. Nothing of the
     * moment is played twice: no new flash, sound mark or blood, and no time passes.
     */
    renderEyes(sample: ReplayFrameSample, followed: number): void;
    /** Where the camera sits: the player's eyes, behind the player, or flying free. */
    get cameraMode(): CameraMode;
    set cameraMode(mode: CameraMode);
    /**
     * Moves the free camera: `forward`, `right` and `up` in game units along
     * where it looks, `yaw` and `pitch` in degrees (pitch down is positive).
     */
    moveFree(move: {
        forward?: number;
        right?: number;
        up?: number;
        yaw?: number;
        pitch?: number;
    }): void;
    /** Moves a free camera to behind the followed player at the next frame; it stays free. */
    placeFreeBehindFollowed(): void;
    /** The map seen from above, for a radar; built once, null without a map. */
    radar(): Radar | null;
    /** The followed player's living teammates, by the team their model says. */
    private teammates;
    private xrayAllies;
    /**
     * Where each teammate's label goes on a canvas of the given size, for the
     * frame last rendered. Teammates behind the camera have none.
     */
    allyTags(sample: ReplayFrameSample, followed: number, width: number, height: number): AllyTag[];
    dispose(): void;
}
