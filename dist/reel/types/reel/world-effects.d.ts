import * as THREE from 'three';
import type { WorldEffect } from '../Replay/ReplayState.ts';
import { type FlashView } from './flash-blinding.ts';
/**
 * Draws grenade effects into the world: HE explosions and their smoke as the
 * engine's sprites, a flashbang's burst of light, and a smoke grenade's cloud.
 * Effects follow the replay clock, so seeking back or forward redraws them
 * at the right age.
 */
export declare class WorldEffects {
    private readonly sprites;
    private readonly loaded;
    private readonly active;
    private readonly blindings;
    private readonly fieldMaterials;
    private lastTime;
    private readonly file;
    constructor(file: (path: string) => Promise<ArrayBuffer | null>);
    /** Loads the sprites the effects need, so they show from their first frame. */
    prepare(effects: WorldEffect[]): Promise<unknown>;
    /**
     * Adds effects that just began. `sees` tells whether the followed player
     * has an unobstructed view of a point, for flashbangs; null when they are
     * dead or there is no one to blind.
     */
    add(parent: THREE.Object3D, effects: WorldEffect[], sees: ((point: THREE.Vector3) => FlashView | null) | null, now?: number): void;
    /** Moves every effect to `time`; a seek back removes them all. */
    update(time: number): void;
    /** How white the followed player's screen is at `time`: 0 to 1. */
    whiteout(time: number): number;
    /** How long the followed player stays blinded after `time`, if they are. */
    blindness(time: number): {
        remaining: number;
        total: number;
    } | null;
    clear(): void;
    dispose(): void;
    private sprite;
    private billboard;
    /**
     * A hit on a player, after the engine's R_BloodSprite: the spray sprite
     * plays once in a quarter of a second at the wound, and drops fall from it.
     */
    private addBlood;
    private addSprite;
    /**
     * TE_GLOWSPRITE: the red flash of a planted bomb. The engine draws a glow
     * whole whenever its centre is in view, so the ground right under the bomb
     * must not cut it: its depth is taken a little nearer to the camera.
     */
    private addGlow;
    /**
     * TE_FIREFIELD, as the engine draws it: `count` sprites at random points in
     * a cube around the position (flat with TEFIRE_FLAG_PLANAR), at half
     * opacity with TEFIRE_FLAG_ALPHA, the animation stretched over their life
     * or looped at 15 fps with TEFIRE_FLAG_LOOP. A smoke cloud sends thousands,
     * so their materials are shared per frame.
     */
    private addField;
    private addFlash;
    private addSmoke;
    private remove;
}
