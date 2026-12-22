import { type EntityTransform } from './EntityTransform.ts';
import type { ReplayFrameCursorResult } from './ReplayFrameCursor.ts';
type ReplayEntityState = {
    entities: any[];
    maxPlayers: number;
    feedFrame(frame: any, modelResources: any[], soundResources: any[], eventResources: any[]): void;
};
type ReplayEntityMap = {
    resources: {
        models: any[];
        sounds: any[];
        events: any[];
    };
};
type ReplayEntityFrameSource = {
    read(): ReplayFrameCursorResult<any> | null;
};
type TransformSnapshot = {
    time: number;
    mapIndex: number;
    transforms: Array<EntityTransform | undefined>;
};
export declare const interpolatePlayerTransforms: (from: TransformSnapshot, to: TransformSnapshot, time: number) => (EntityTransform | undefined)[];
export declare class ReplayEntitySampler {
    private maps;
    private frames;
    private state;
    private previous;
    private next;
    constructor(maps: ReplayEntityMap[], frames: ReplayEntityFrameSource, state: ReplayEntityState, initialTime: number, initialMapIndex: number);
    sample(time: number): (EntityTransform | undefined)[];
    private readNextSnapshot;
}
export {};
