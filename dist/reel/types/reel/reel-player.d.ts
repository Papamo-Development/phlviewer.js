import type { HighlightReel } from './highlight-reel.ts';
export type ReelPosition = {
    mode: 'reel' | 'match';
    time: number;
};
export type ReelSection = {
    start: number;
    end: number;
};
export type ReelPlayerState = {
    playing: boolean;
    /** Playing, but stopped at the end of what a live match has delivered so far. */
    waiting: boolean;
    position: ReelPosition;
    /** Length of what is playing: the reel, or the whole match. */
    length: number;
    /** Demo time of the frame shown, for the timeline marker. */
    demoTime: number;
    volume: number;
    section: ReelSection | null;
};
/**
 * Plays a highlight reel or the whole match with sound, without any controls
 * of its own. Pages draw their buttons and call it; `onChange` reports state.
 * The audio clock paces the picture, so sound and image stay together.
 */
export declare class ReelPlayer {
    readonly reel: HighlightReel;
    private readonly onChange;
    private playingNow;
    /** Playing, but stopped at the end of what a live match has delivered so far. */
    private waitingNow;
    private position;
    private volumeLevel;
    private marked;
    private audioContext;
    private masterGain;
    private audioSources;
    /** Bumped on every start and stop, so a stale animation loop ends itself. */
    private run;
    private disposed;
    constructor(reel: HighlightReel, onChange?: (state: ReelPlayerState) => void);
    get state(): ReelPlayerState;
    private length;
    private emit;
    /** Draws the frame at the current position without playing. */
    draw(): Promise<void>;
    private stopAudio;
    pause(): void;
    /** Plays `buffer` so that its time `offset` is heard at context time `at`. */
    private schedule;
    play(): Promise<void>;
    /** Stops the clock at the end of what has arrived, still counted as playing. */
    private waitAtEnd;
    /** Call after a live reel was refreshed: playback that was waiting for more goes on. */
    grew(): void;
    toggle(): void;
    /** Moves to `time` in the current mode; keeps playing if it was playing. */
    seek(time: number): void;
    /** Jumps into the whole match at a demo time, as a timeline click does. */
    seekMatch(demoTime: number): void;
    /** Back to the highlight reel from its start, playing. */
    playHighlights(): void;
    setVolume(volume: number): void;
    /** Marks a stretch of the match for export, showing its first frame paused; null clears it. */
    setSection(section: ReelSection | null): void;
    /** Exports the marked section, or the highlights when none is marked. */
    exportMp4(onProgress: (fraction: number) => void, signal?: AbortSignal): Promise<Blob>;
    dispose(): void;
}
