interface SpriteHeader {
    version: number;
    type: SpriteType;
    alphaType: SpriteAlphaType;
    radius: number;
    width: number;
    height: number;
    frameCount: number;
    beamLength: number;
    syncType: SpriteSyncType;
}
interface SpriteFrame {
    group: number;
    position: number[];
    width: number;
    height: number;
    data: Uint8Array;
}
export declare enum SpriteType {
    VP_PARALLEL_UPRIGHT = 0,
    FACING_UPRIGHT = 1,
    VP_PARALLEL = 2,
    ORIENTED = 3,
    VP_PARALLEL_ORIENTED = 4
}
export declare enum SpriteAlphaType {
    SPR_NORMAL = 0,
    SPR_ADDITIVE = 1,
    SPR_INDEXALPHA = 2,
    SPR_ALPHTEST = 3
}
export declare enum SpriteSyncType {
    SYNCHRONIZED = 0,
    RANDOM = 1
}
export declare class Sprite {
    header: SpriteHeader;
    frames: SpriteFrame[];
    constructor(header: SpriteHeader, frames: SpriteFrame[]);
    static parse(buffer: ArrayBuffer): Sprite;
}
export {};
