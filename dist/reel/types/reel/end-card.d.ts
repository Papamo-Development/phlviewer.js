/**
 * The closing card of a highlight reel: the service's or community's logo
 * with the player's name under it. Animated, and drawn into the same 2D
 * canvas as the clips, so playback and the exported MP4 match.
 */
export type EndCard = {
    /** The 1.6 Competitive or partner logo; null draws the name alone. */
    logo: CanvasImageSource | null;
    /** The player's in-game name. */
    name: string;
    /** Accent for the underline and the light sweep, as a CSS colour. */
    accent?: string;
    /** Seconds the card lasts; at least 2.5. */
    seconds?: number;
};
export declare const END_CARD_SECONDS = 4.5;
/**
 * Draws the card `t` seconds in. `background` is the reel's last frame,
 * which fades into the card.
 */
export declare function drawEndCard(context: CanvasRenderingContext2D, width: number, height: number, card: EndCard, t: number, background: CanvasImageSource | null): void;
