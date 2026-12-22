export interface WadTexture {
    type: 'texture';
    name: string;
    width: number;
    height: number;
    data: Uint8Array;
}
export interface WadDecal {
    type: 'decal';
    name: string;
    width: number;
    height: number;
    data: Uint8Array;
}
export interface WadCache {
    type: 'cache';
    name: string;
}
export interface WadFont {
    type: 'font';
    name: string;
    width: number;
    height: number;
    rowCount: number;
    rowHeight: number;
    glyphs: {
        x: number;
        y: number;
        width: number;
        height: number;
    }[];
    data: Uint8Array;
}
export interface WadUnknown {
    type: 'unknown';
    name: string;
    data: Uint8Array;
}
export type WadEntry = WadTexture | WadDecal | WadCache | WadFont | WadUnknown;
export declare class Wad {
    entries: WadEntry[];
    constructor(entries: WadEntry[]);
    static parse(buffer: ArrayBuffer, name?: string): Wad;
}
