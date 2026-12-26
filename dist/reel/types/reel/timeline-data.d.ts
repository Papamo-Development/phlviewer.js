import type { HighlightInput, HighlightTeam } from './highlight-picker.ts';
import { type ReelText } from './text.ts';
export type TimelineRound = {
    /** The parser's round number. */
    round: number;
    /** Round number as players count it: warmup and restart stubs left out. */
    label: number;
    start: number;
    /** When the next round begins: a decided round plays on until the restart. */
    end: number;
    winner: HighlightTeam | null;
};
/** `report` is a moment someone flagged for review; the embedding page adds these to a timeline's markers. */
export type TimelineMarkerKind = 'kill' | 'death' | 'bomb-planted' | 'bomb-defused' | 'bomb-exploded' | 'report';
export type TimelineMarker = {
    time: number;
    kind: TimelineMarkerKind;
    /** Tooltip text, such as "Round 5 · killed cactus (ak47, headshot)". */
    text: string;
    /** For kills and deaths: the weapon, as the kill feed names it, and whether it was a headshot. */
    weapon?: string;
    headshot?: boolean;
};
export type TimelineHighlight = {
    index: number;
    start: number;
    end: number;
    title: string;
};
export type TimelineData = {
    length: number;
    rounds: TimelineRound[];
    markers: TimelineMarker[];
    highlights: TimelineHighlight[];
};
export type TimelineObjective = {
    time: number;
    round: number;
    objective: 'bomb-planted' | 'bomb-defused' | 'bomb-exploded';
};
/**
 * Real rounds and their numbers as players count them. Restarts and warmup
 * leave short rounds with no winner; those get no number.
 */
export declare const countRounds: (input: HighlightInput, length?: number) => TimelineRound[];
/**
 * Builds the match timeline: rounds coloured by winner, the followed player's
 * kills and deaths, bomb events, and the reel's clips.
 */
export declare const buildTimeline: (options: {
    input: HighlightInput;
    objectives: TimelineObjective[];
    length: number;
    player: string | null;
    nameOf: (ref: string) => string;
    highlights?: TimelineHighlight[];
    text?: ReelText;
}) => TimelineData;
