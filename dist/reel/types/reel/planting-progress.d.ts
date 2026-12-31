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
/**
 * The game's progress bar, measured on real CS 1.6 and CS 1.3 footage: a box a
 * quarter of the screen in and 64 pixels below the middle, half the screen
 * wide and 10 pixels tall, with a one-pixel outline and a six-pixel fill two
 * pixels inside it. Both are added to the picture (no dark backing), the
 * outline fainter than the fill. Laid out on the HUD's 480 pixel tall screen.
 */
export declare function drawPlantingProgress(context: Context, width: number, height: number, progress: number | null): void;
export {};
