import type { ExtractedMatchEvents } from './MatchEvents';
export type DemoMomentType = 'quick-multikill' | 'round-multikill' | 'clutch' | 'knife-kill' | 'single-kill';
export type DemoMoment = {
    id: string;
    type: DemoMomentType;
    playerId: string;
    player: string;
    title: string;
    detail: string;
    time: number;
    seekTime: number;
    endTime: number;
    eventTimes: number[];
    entityIndex: number;
    establishEntityIndex: number | null;
    mapIndex: number;
    round: number;
};
export declare const buildDemoMoments: (analysis: ExtractedMatchEvents) => DemoMoment[];
