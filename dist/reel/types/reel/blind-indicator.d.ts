/**
 * Draws a flashbang blinding as an indicator instead of a white screen: a
 * light tint, and in the centre an eye with a slash inside a ring that empties
 * as the blindness wears off.
 */
export declare const drawBlindIndicator: (context: CanvasRenderingContext2D, width: number, height: number, blindness: {
    remaining: number;
    total: number;
}, whiteout: number) => void;
