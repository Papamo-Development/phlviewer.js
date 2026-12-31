import type { TimelineData } from './timeline-data.ts';
import { type KillIcons } from './kill-icons.ts';
import { type ReelText } from './text.ts';
/** Longest section that can be marked for export, in seconds. */
export declare const MAX_SECTION = 300;
export type TimelineSection = {
    start: number;
    end: number;
};
/**
 * A match scrubber: one segment per round coloured by the winning side, the
 * player's kills, deaths and bomb events as ticks above it, and the reel's
 * clips outlined. Clicking calls `onSeek` with a demo time.
 */
export declare class TimelineView {
    private data;
    private readonly onSeek;
    private readonly onSection;
    /** Kill feed sprites from `loadKillIcons`; without them kills and deaths are ticks. */
    private readonly icons;
    private readonly text;
    readonly element: HTMLDivElement;
    private readonly canvas;
    private readonly tooltip;
    private position;
    private width;
    private section;
    private drag;
    /** Fingers on the track, by pointer, with where each is across it. */
    private readonly fingers;
    private pinch;
    /** Index of the round under the pointer, and each round's growth from 0 to 1. */
    /** The stretch of the match shown, in demo seconds. */
    private view;
    private pending;
    private hoveredRound;
    /** Where each marker was last drawn, for hover. */
    private markerBoxes;
    private readonly growth;
    private animating;
    /**
     * `onSeek` gets the demo time of a click; `onSection` the section marked by
     * dragging across the track (at most MAX_SECTION seconds), or null once cleared.
     */
    constructor(data: TimelineData, onSeek: (demoTime: number) => void, onSection?: (section: TimelineSection | null) => void, 
    /** Kill feed sprites from `loadKillIcons`; without them kills and deaths are ticks. */
    icons?: KillIcons, text?: ReelText);
    /**
     * A click marks the highlight under it, or else the whole round, and jumps
     * to its start. A click inside what is already marked jumps to that exact
     * time and keeps the mark. Between rounds it only jumps.
     */
    private select;
    private flashTimer;
    /** Shows a short message above the track at `x`. */
    private flash;
    /** The kill feed weapon icon for a kill or death; deaths are red. Headshots show only in the tooltip. */
    private markerIcons;
    /**
     * Replaces what the track shows, for a match that is still going: more
     * rounds and markers, and a longer span. The marked section and the zoom
     * stay; a track that showed the whole match keeps showing all of it.
     */
    setData(data: TimelineData): void;
    /**
     * Seconds of the match that exist but are not loaded yet, drawn as a hatched
     * stretch after the loaded part: what is still downloading, and what a
     * delayed live match has not released. Zero for a finished recording.
     */
    setPending(seconds: number): void;
    /** The loaded match plus what is not loaded yet. */
    private total;
    /** Removes the marked section. */
    clearSection(): void;
    /** Moves the playhead to a demo time; null hides it. */
    setPosition(demoTime: number | null): void;
    private x;
    private timeAt;
    /** Seconds of match the track shows; less than the match once zoomed in. */
    private span;
    /** Sets the visible window, kept inside the match and at least MIN_VIEW long. */
    private setView;
    private canvasX;
    /** Two fingers on the track: what they held when the second one landed. */
    private startPinch;
    /**
     * Spreading the fingers zooms in and pinching zooms out, as Ctrl+wheel does;
     * the moment between them stays between them, so moving both also pans.
     */
    private movePinch;
    /** A pinch ends with its first lifted finger; the other one then selects nothing. */
    private liftFinger;
    /** Ctrl+wheel zooms around the pointer; a plain wheel pans once zoomed in. */
    private wheel;
    private setHoveredRound;
    private hover;
    private draw;
}
