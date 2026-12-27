import { ReplayMap } from './ReplayMap';
import { Reader } from '../Reader';
export declare class Replay {
    header: any;
    mapName: string;
    directories: any;
    constructor(header: any, directories: any);
    static parseFromArrayBuffer(buffer: ArrayBuffer): Replay;
    static parseFullFromArrayBuffer(buffer: ArrayBuffer): Replay;
    static parseIntoChunks(buffer: ArrayBuffer): {
        length: number;
        gameDir: string;
        maps: ReplayMap[];
        deltaDecoders: {
            [name: string]: import("./DeltaDecoder").DeltaDecoder;
        };
        customMessages: any;
        highlights: import("./Highlights").ReplayHighlights;
        matchEvents: import("./MatchEvents").ExtractedMatchEvents;
        weaponEvents: any[];
        moments: import("./Moments").DemoMoment[];
        header: {
            demoProtocol: number;
            netProtocol: number;
            mapName: string;
            modName: string;
            mapCrc: number;
            dirOffset: number;
        };
    };
    static readHeader(r: Reader): {
        demoProtocol: number;
        netProtocol: number;
        mapName: string;
        modName: string;
        mapCrc: number;
        dirOffset: number;
    };
    static readDirectories(r: Reader, offset: number): {
        id: number;
        name: string;
        flags: number;
        cdTrack: number;
        time: number;
        frames: number;
        offset: number;
        length: number;
    }[];
    static readFrame(r: Reader, deltaDecoders: any, customMessages: any): any;
    static readFrameData(r: Reader, deltaDecoders: any, customMessages: any): any;
}
/**
 * The byte size of the frame at `offset`, or -1 while part of it has not
 * arrived yet. Throws on a frame type the format does not have.
 */
export declare const frameSizeAt: (view: DataView, offset: number, limit: number) => number;
/**
 * Parses a demo that is still being recorded. Bytes are appended as they
 * arrive, in any split; the result holds everything up to the last finished
 * ten-second chunk and has the shape parseIntoChunks returns, so a session
 * built on it plays what has arrived and sees more after each append.
 *
 * A demo in progress has no directory yet (the recorder writes it on stop),
 * so the segments are found from the frames: the loading segment ends at its
 * first type 5 frame and the playback segment follows it directly.
 */
export declare class ReplayStream {
    /** What has been parsed so far; the same object for the stream's whole life. */
    readonly parsed: any;
    /** True once the recording's closing frame has been read. */
    finished: boolean;
    private bytes;
    private used;
    private reader;
    private offset;
    private phase;
    private readonly state;
    private readonly events;
    private currentMap;
    private currentChunk;
    private chunkOffset;
    private lastTime;
    constructor();
    /** How many bytes have been appended; the next range to ask for starts here. */
    get byteLength(): number;
    /** Adds the next bytes of the file. Returns true when a new chunk became playable. */
    append(data: Uint8Array): boolean;
    private noteMap;
    private feed;
    private loadingFrame;
    /** Gives the open chunk its frames, from its first up to `end`, and makes it playable. */
    private closeChunk;
    private openChunk;
    private playbackFrame;
}
