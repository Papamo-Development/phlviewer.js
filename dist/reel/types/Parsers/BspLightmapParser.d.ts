export interface BspLightmapNode {
    children: BspLightmapNode[];
    isFilled: boolean;
    x: number;
    y: number;
    width: number;
    height: number;
}
export declare class BspLightmapParser {
    static TEXTURE_SIZE: number;
    static init(lightmap: Uint8Array): BspLightmapParser;
    private lightmap;
    private texture;
    private block;
    private constructor();
    getTexture(): Uint8Array<ArrayBufferLike>;
    processFace(faceData: Float32Array, texinfo: {
        s: number[];
        sShift: number;
        t: number[];
        tShift: number;
        textureIndex: number;
        flags: number;
    }, offset: number): void;
    private getDimensions;
    private readLightmap;
    private findFreeSpace;
}
