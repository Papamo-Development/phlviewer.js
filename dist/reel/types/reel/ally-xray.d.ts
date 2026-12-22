import * as THREE from 'three';
/**
 * Teammates seen through walls, as the game's team outline shows them: the
 * part of the body hidden behind something is filled dark with a blue rim,
 * and the fill turns red from the feet up by the health the player has lost.
 * Parts in plain view are left alone.
 *
 * Drawn straight after the world, while its depth buffer is still there:
 *  1. the bodies again, writing only the stencil where they are the surface in
 *     view, so the fill never covers a visible part;
 *  2. the fill with the depth test off, wherever the stencil is still clear;
 *  3. the rim: the bodies shifted a few pixels each way, only where they land
 *     behind the world and on no body.
 */
export type XrayAlly = {
    /** The player's model and held weapon. */
    groups: readonly THREE.Object3D[];
    /** World height below which the fill is red; null when the health is unknown. */
    redBelow: number | null;
    /**
     * World height below which nothing is drawn. Feet sink a little into the
     * floor, which would otherwise count as hidden and outline every boot.
     */
    floor: number;
};
export declare class AllyXray {
    private readonly scene;
    private readonly proxies;
    private readonly fills;
    private readonly made;
    private readonly resolution;
    private readonly mask;
    private readonly rim;
    /** Draws the allies over the world just rendered; call before its depth is cleared. */
    render(renderer: THREE.WebGLRenderer, camera: THREE.Camera, allies: readonly XrayAlly[], width: number, height: number): void;
    /** A second mesh over the same vertex buffers, so the model itself is never touched. */
    private proxy;
    dispose(): void;
}
