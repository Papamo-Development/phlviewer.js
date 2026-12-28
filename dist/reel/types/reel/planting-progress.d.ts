/** Planting is a three-second action in both CS 1.3 and CS 1.6.
 * HLTV does not receive the planter's private BarTime message. Its player
 * animation does record the action; holding C4 alone never starts the bar.
 */
export declare class PlantingProgress {
    private start;
    private player;
    private lastTime;
    update(time: number, player: number | null, alive: boolean, sequence: string, planted: boolean): void;
    at(time: number): number | null;
}
type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
/** The game's centred orange progress rail, included in playback and export. */
export declare function drawPlantingProgress(context: Context, width: number, height: number, progress: number | null): void;
export {};
