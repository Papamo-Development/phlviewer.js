import type { BitStream } from '../BitReader';
import type { DeltaDecoder } from './DeltaDecoder';
export declare function readDelta(bs: BitStream, dd: DeltaDecoder): {
    [name: string]: any;
};
export declare const getInitialDeltaDecoders: () => {
    [name: string]: DeltaDecoder;
};
