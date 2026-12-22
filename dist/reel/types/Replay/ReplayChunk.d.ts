import { Reader } from '../Reader';
import type { ReplayState } from './ReplayState';
export declare class ReplayChunk {
    state: ReplayState;
    startTime: number;
    timeLength: number;
    data: Uint8Array | null;
    reader: Reader | null;
    constructor(initialState: ReplayState, startTime: number);
    setData(data: Uint8Array): void;
}
