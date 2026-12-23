import type { Bsp } from '../Bsp.ts';
/**
 * Light of the world surface under a point, 0 to 1 per channel averaged, or
 * null over nothing. GoldSrc lights a model this way (R_LightPoint): it goes
 * straight down from the model's origin, the eye for a view model, to the
 * first lit surface and takes that spot of the lightmap. So a player standing
 * in shadow holds a dark weapon.
 */
export type LightPoint = (x: number, y: number, z: number) => number | null;
export declare const buildLightPoint: (bsp: Bsp) => LightPoint;
