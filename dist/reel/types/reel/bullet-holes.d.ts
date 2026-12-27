import * as THREE from 'three';
import type { ReplayFrameSample } from './replay-session.ts';
/**
 * Bullet holes on the map. A recording has no message for them: the game's
 * client makes them itself from each shot, and so does this. They stay until
 * the round is over.
 */
export declare class BulletHoles {
    private readonly paths;
    private readonly raycaster;
    private readonly pending;
    private readonly group;
    private meshes;
    private placed;
    private next;
    private readonly map;
    constructor(parent: THREE.Object3D, map: THREE.Object3D, file: (path: string) => Promise<ArrayBuffer | null>);
    /** Notes the shots of a sample; their holes appear with the next frames drawn. */
    add(sample: ReplayFrameSample): void;
    /** Makes the noted holes, a few at a time, or `all` of them after a jump in time. */
    update(all?: boolean): void;
    clear(): void;
    dispose(): void;
    private load;
    private trace;
    private place;
}
