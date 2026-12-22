import { type ReplayChunkPosition } from './ReplayTimeline.ts';
type ReplayFrameChunk = {
    data: Uint8Array | null;
};
type ReplayFrameMap = {
    chunks: ReplayFrameChunk[];
};
export type ReplayFrameCursorPosition = ReplayChunkPosition & {
    offset: number;
};
export type ReplayFrameCursorResult<Frame> = ReplayFrameCursorPosition & {
    frame: Frame;
};
export type ReplayFrameReader = {
    length(): number;
    tell(): number;
    seek(offset: number): void;
};
export declare class ReplayFrameCursor<Frame, FrameReader extends ReplayFrameReader> {
    private maps;
    private createReader;
    private decodeFrame;
    private mapIndex;
    private chunkIndex;
    private reader;
    constructor(maps: ReplayFrameMap[], createReader: (buffer: ArrayBuffer) => FrameReader, decodeFrame: (reader: FrameReader) => Frame);
    getPosition(): ReplayFrameCursorPosition;
    reset(): void;
    seek(position: ReplayFrameCursorPosition): void;
    read(): ReplayFrameCursorResult<Frame> | null;
    peek(): ReplayFrameCursorResult<Frame> | null;
    private setPosition;
}
export {};
