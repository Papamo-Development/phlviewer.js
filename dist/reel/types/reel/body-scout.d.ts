/**
 * Reads the recording a little ahead of the picture and reports each player's
 * coming body animations. The game shows some things before the recording says
 * why: a grenade's pin is pulled before the body throws, and only the throw is
 * recorded. Knowing a throw is coming lets the viewer pull the pin in time.
 */
export type ComingBodySequence = {
    time: number;
    entityIndex: number;
    /** The body's `sequence` number in the player's own model. */
    sequence: number;
};
/** Longer than any pin pull, so its start is known before it is due. */
export declare const SCOUT_SECONDS = 1.5;
type ScoutState = {
    entities: any[];
    maxPlayers: number;
    feedFrame(frame: any, models: any[], sounds: any[], events: any[]): void;
};
type ScoutFrame = {
    mapIndex: number;
    frame: any;
};
type ScoutMap = {
    resources: {
        models: any[];
        sounds: any[];
        events: any[];
    };
};
export declare class BodyScout {
    private readonly state;
    private readonly maps;
    private readonly read;
    private readonly sequences;
    private coming;
    private held;
    private ended;
    /**
     * `state` must be the scout's own copy, at the moment the picture starts
     * from; `read` gives the frames after it, or null at the recording's end.
     */
    constructor(state: ScoutState, maps: ScoutMap[], read: () => ScoutFrame | null);
    private note;
    /** The body animations that start after `time`, within the scout's reach. */
    ahead(time: number): ComingBodySequence[];
}
export {};
