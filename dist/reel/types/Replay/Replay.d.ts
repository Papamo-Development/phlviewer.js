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
