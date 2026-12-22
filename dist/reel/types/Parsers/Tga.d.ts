export declare class Tga {
    name: string;
    width: number;
    height: number;
    data: Uint8Array;
    constructor(name: string, width: number, height: number, data: Uint8Array);
    static parse(buffer: ArrayBuffer, name: string): Tga;
}
