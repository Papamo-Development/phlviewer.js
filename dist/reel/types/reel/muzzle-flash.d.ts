import * as THREE from 'three';
export { muzzleFlashAttachment, parseMuzzleFlashType, sequenceMuzzleFlash } from './effect-rules.ts';
/**
 * Draws muzzle flash sprites additively, facing the camera with a random
 * roll, and removes them after a frame or two.
 */
export declare class MuzzleFlashes {
    private readonly sprites;
    private readonly loaded;
    private readonly active;
    private serial;
    constructor(file: (path: string) => Promise<ArrayBuffer | null>);
    /** Resolves once the sprites have loaded, so the first shot has a flash. */
    ready(): Promise<unknown>;
    /** Shows a flash at `position` (in `parent`'s space) until `time` + a frame. */
    add(parent: THREE.Object3D, position: THREE.Vector3, options: string, time: number, sizeScale?: number): void;
    /** Removes flashes that have had their frame; a seek back removes all. */
    update(time: number): void;
}
