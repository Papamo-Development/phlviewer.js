import * as THREE from 'three';
import type { Bsp } from '../Bsp.ts';
/** Brightness applied on top of the raw lightmap, close to GoldSrc's default gamma look. */
export declare const WORLD_BRIGHTNESS = 1.6;
export type WorldBuildResult = {
    group: THREE.Group;
    bsp: Bsp;
    missingTextures: string[];
};
/**
 * Builds the static world: brush model 0 plus every visible brush entity at
 * its spawn position. Doors and other moving brushes stay where the map puts them.
 */
export declare const buildWorld: (bsp: Bsp, wads: ArrayBuffer[]) => WorldBuildResult;
export declare const parseMap: (name: string, buffer: ArrayBuffer) => Bsp;
/** WAD file names the map asks for, from its worldspawn entity. */
export declare const mapWadNames: (bsp: Bsp) => string[];
