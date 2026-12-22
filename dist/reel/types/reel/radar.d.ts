import * as THREE from 'three';
import type { HudContext } from './reel-hud.ts';
/**
 * A top-down picture of the map made from its own floors, so a radar works
 * for every map without an overview image. North (+Y) is up, east (+X) right.
 */
export type Radar = {
    image: HTMLCanvasElement | OffscreenCanvas;
    /** World coordinates of the picture's left and top edges. */
    left: number;
    top: number;
    /** Pixels per world unit. */
    scale: number;
    size: number;
};
export type RadarDot = {
    x: number;
    y: number;
    yaw: number;
    color: string;
    followed: boolean;
};
/** Draws every walkable-looking face of the map group (faces that point up). */
export declare const buildRadar: (map: THREE.Object3D) => Radar | null;
/** Draws the radar in a square at (x, y) with a dot and a facing tick per player. */
export declare const drawRadar: (context: HudContext, x: number, y: number, side: number, radar: Radar | null, dots: readonly RadarDot[], unit: number) => void;
