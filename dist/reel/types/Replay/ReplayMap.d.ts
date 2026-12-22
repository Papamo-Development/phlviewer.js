import type { ReplayChunk } from './ReplayChunk';
export declare class ReplayMap {
    name: string;
    chunks: ReplayChunk[];
    resources: any;
    constructor(mapFilePath: string);
    setResources(resources: any[]): void;
    addChunk(chunk: ReplayChunk): void;
}
