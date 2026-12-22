export type EntityTransform = {
    origin: [number, number, number];
    angles: [number, number, number];
};
export declare const readEntityTransform: (entity: any) => EntityTransform | null;
export declare const interpolateAngle: (from: number, to: number, fraction: number) => number;
export declare const interpolateEntityTransform: (from: EntityTransform, to: EntityTransform, fraction: number) => EntityTransform;
export declare const applyEntityTransform: (entity: any, transform: EntityTransform) => any;
