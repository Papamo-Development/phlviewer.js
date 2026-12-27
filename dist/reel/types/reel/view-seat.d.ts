/** Seconds the picture stays with the followed player after they die. */
export declare const DEATH_VIEW_TIME = 3;
type SeatPlayer = {
    entityIndex: number;
    alive: boolean;
    model: string;
};
/**
 * The player a frame is seen and heard through. It is the followed player while
 * they are alive, and for the first seconds after they die, as in the game.
 * After that, or while they are not in the match yet, it is a living teammate,
 * or else any living player, kept until that player dies too.
 *
 * The picture and the sound walk through the match separately, so each keeps
 * its own seat.
 */
export declare class ViewSeat {
    private aliveAt;
    private standIn;
    /** The followed player's side at a demo time; asked only when a new stand-in is needed. */
    private readonly teamAt;
    constructor(teamAt: (time: number) => string | null);
    at(players: readonly SeatPlayer[], followed: number, time: number): number;
}
export {};
