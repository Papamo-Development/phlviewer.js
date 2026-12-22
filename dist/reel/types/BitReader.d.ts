export declare class BitView {
    static scratch: DataView<ArrayBuffer>;
    private view;
    constructor(buffer: ArrayBufferLike);
    getBits(_offset: number, bits: number, signed?: boolean): number;
    getInt8(offset: number): number;
    getUint8(offset: number): number;
    getInt16(offset: number): number;
    getUint16(offset: number): number;
    getInt32(offset: number): number;
    getUint32(offset: number): number;
    getFloat32(offset: number): number;
    getFloat64(offset: number): number;
}
export declare class BitStream {
    private view;
    index: number;
    constructor(source: ArrayBufferLike);
    readBits(bits: number, signed?: boolean): number;
    readInt8(): number;
    readUint8(): number;
    readInt16(): number;
    readUint16(): number;
    readInt32(): number;
    readUint32(): number;
    readFloat32(): number;
    readFloat64(): number;
    readString(bytes?: number, utf8?: boolean): string;
}
