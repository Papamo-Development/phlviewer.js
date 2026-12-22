import { vec3 } from 'gl-matrix';
import { Bsp, type BspTexture } from '../Bsp';
import { Reader } from '../Reader';
import { BspLightmapParser } from '../Parsers/BspLightmapParser';
export declare function parseModels(models: BspLumpModel[], faces: BspLumpFace[], edges: BspLumpEdge[], surfEdges: BspLumpSurfedge[], vertices: BspLumpVertex[], texinfo: BspLumpTexInfo[], textures: BspTexture[], lightmap: BspLightmapParser): {
    origin: vec3;
    faces: {
        buffer: Float32Array;
        textureIndex: number;
        hasLightmap: boolean;
    }[];
}[];
export declare enum BspLumpIndex {
    Entities = 0,
    Planes = 1,
    Textures = 2,
    Vertices = 3,
    Visibility = 4,
    Nodes = 5,
    TexInfo = 6,
    Faces = 7,
    Lighting = 8,
    ClipNodes = 9,
    Leaves = 10,
    MarkSurfaces = 11,
    Edges = 12,
    SurfEdges = 13,
    Models = 14
}
export interface BspLump {
    offset: number;
    length: number;
}
export interface BspLumpFace {
    plane: number;
    planeSide: number;
    firstEdge: number;
    edgeCount: number;
    textureInfo: number;
    styles: number[];
    lightmapOffset: number;
}
export interface BspLumpModel {
    mins: number[];
    maxs: number[];
    origin: vec3;
    headNodes: number[];
    visLeaves: number;
    firstFace: number;
    faceCount: number;
}
export type BspLumpEdge = number[];
export type BspLumpSurfedge = number;
export type BspLumpVertex = number[];
export interface BspLumpTexInfo {
    s: number[];
    sShift: number;
    t: number[];
    tShift: number;
    textureIndex: number;
    flags: number;
}
export type BspLumpLightmap = Uint8Array;
export declare const BspParser: {
    parse(name: string, buffer: ArrayBuffer): Bsp;
    loadFaces(r: Reader, offset: number, length: number): BspLumpFace[];
    loadModels(r: Reader, offset: number, length: number): BspLumpModel[];
    loadEdges(r: Reader, offset: number, length: number): BspLumpEdge[];
    loadSurfEdges(r: Reader, offset: number, length: number): BspLumpSurfedge[];
    loadVertices(r: Reader, offset: number, length: number): BspLumpVertex[];
    loadTexInfo(r: Reader, offset: number, length: number): BspLumpTexInfo[];
    loadLightmap(r: Reader, offset: number, length: number): BspLumpLightmap;
    loadTextureData(r: Reader): {
        name: string;
        width: number;
        height: number;
        data: Uint8Array<ArrayBuffer>;
        isExternal: true;
    } | {
        name: string;
        width: number;
        height: number;
        data: Uint8Array<ArrayBuffer>;
        isExternal: false;
    };
    loadTextures(r: Reader, offset: number): BspTexture[];
    loadEntities(r: Reader, offset: number, length: number): {
        [name: string]: any;
    }[];
};
