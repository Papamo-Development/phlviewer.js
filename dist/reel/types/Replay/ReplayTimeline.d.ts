export type ReplayChunkPosition = {
    mapIndex: number;
    chunkIndex: number;
};
export declare class ReplayTimeline {
    currentMap: number;
    currentChunk: number;
    currentTime: number;
    currentTick: number;
    isPlaying: boolean;
    isPaused: boolean;
    speed: number;
    reset(): void;
    play(): void;
    pause(): void;
    speedUp(): void;
    speedDown(): void;
    clampSeekTime(replayLength: number, value: number): number;
    timeAtPercent(replayLength: number, value: number): number;
    nextFrameTime(dt: number): number;
    renderTime(accumulatorSeconds: number): number;
    setPosition(position: ReplayChunkPosition, time: number): void;
}
export declare const nextReplayChunkPosition: (maps: Array<{
    chunks: unknown[];
}>, current: ReplayChunkPosition) => ReplayChunkPosition | null;
