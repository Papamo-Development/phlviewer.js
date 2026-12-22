import * as THREE from 'three';
export declare const SKY_SIDES: readonly ["up", "dn", "ft", "bk", "lf", "rt"];
export type SkySide = (typeof SKY_SIDES)[number];
/** Sky image paths for a sky name, such as `gfx/env/desertup.tga`. */
export declare const skyImagePaths: (skyName: string) => Record<SkySide, string>;
/**
 * Builds a sky box around the origin from whichever side images loaded.
 * Draw it with a camera at the origin that shares the view's rotation.
 */
export declare const buildSky: (images: Partial<Record<SkySide, ArrayBuffer | null>>) => THREE.Group | null;
