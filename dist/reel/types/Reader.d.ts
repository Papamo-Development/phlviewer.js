export declare enum ReaderDataType {
    UByte = 0,
    Byte = 1,
    UShort = 2,
    Short = 3,
    UInt = 4,
    Int = 5,
    Float = 6,
    Double = 7,
    NString = 8,
    String = 9
}
export declare class Reader {
    data: DataView;
    offset: number;
    constructor(data: ArrayBuffer);
    length(): number;
    tell(): number;
    seek(offset: number): void;
    skip(offset: number): void;
    b(): number;
    ub(): number;
    s(isLittleEndian?: boolean): number;
    us(isLittleEndian?: boolean): number;
    i(isLittleEndian?: boolean): number;
    ui(isLittleEndian?: boolean): number;
    f(isLittleEndian?: boolean): number;
    lf(isLittleEndian?: boolean): number;
    str(): string;
    nstr(length: number): string;
    arr<T>(length: number, f: () => T): T[];
    arrx(length: number, type: ReaderDataType.UByte): Uint8Array;
    arrx(length: number, type: ReaderDataType.Byte): Int8Array;
    arrx(length: number, type: ReaderDataType.UShort): Uint16Array;
    arrx(length: number, type: ReaderDataType.Short): Int16Array;
    arrx(length: number, type: ReaderDataType.UInt): Uint32Array;
    arrx(length: number, type: ReaderDataType.Int): Int32Array;
    arrx(length: number, type: ReaderDataType.Float): Float32Array;
    arrx(length: number, type: ReaderDataType.Double): Float64Array;
    arrx(length: number, type: ReaderDataType.NString, nstrlen: number): string[];
    arrx(length: number, type: ReaderDataType.String): string[];
}
