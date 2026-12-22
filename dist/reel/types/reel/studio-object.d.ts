import * as THREE from 'three';
import type { StudioModel, StudioTexture } from '../Parsers/StudioModel.ts';
/**
 * Three.js view of a StudioModel. The model skins its vertices on the CPU into
 * its own interleaved arrays (position, uv); this object shares those arrays
 * with the GPU and re-uploads them after each pose.
 */
export declare class StudioObject {
    readonly group: THREE.Group<THREE.Object3DEventMap>;
    readonly model: StudioModel;
    private readonly buffers;
    private readonly materials;
    /** `textures` overrides the model's own, for models whose textures live in a `T.mdl`. */
    constructor(model: StudioModel, textures?: StudioTexture[]);
    /** Uploads vertices after the StudioModel was posed. */
    commit(): void;
    setLight(light: number): void;
    dispose(): void;
}
