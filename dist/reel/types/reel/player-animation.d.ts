/**
 * Third-person player animation from HLTV entity state, following the CS
 * client: the upper body plays the networked sequence and frame, the legs play
 * the gait sequence at a rate set by ground speed, and the body turns toward
 * the direction of travel. Ported from the PlayerModelScene of
 * aportner/hlviewer.js (MIT).
 */
export type GaitState = {
    sequence: number;
    frame: number;
    yaw: number;
    hasYaw: boolean;
    lastOrigin: [number, number];
    secondsSinceMovement: number;
    velocity: [number, number];
};
export type GaitSequenceInfo = {
    frameCount: number;
    fps: number;
    /** Distance the sequence covers per loop along x, in units. */
    linearMovementX: number;
};
export type PlayerPose = {
    sequence: number;
    frame: number;
    gaitSequence: number;
    gaitFrame: number;
    /** Studio blend controllers, 0-255: [yaw, pitch]. */
    blend: [number, number];
    /** Model yaw in degrees. */
    bodyYaw: number;
};
export declare const normalizeAngle: (angle: number) => number;
export declare const createGaitState: (origin: [number, number, number], yaw: number) => GaitState;
/**
 * The index in a model of the sequence a demo names. A demo recorded before
 * CS 1.6 numbers the flinch and death sequences from 83, where a CS 1.6
 * player model has its shield sequences; drawn unshifted, a dying player
 * crouches behind a shield that is not there. `labels` are the model's
 * sequence labels; a model that itself has the old layout needs no shift.
 */
export declare const modelSequenceIndex: (sequence: number, labels: readonly string[], legacyDemo: boolean) => number;
/** Advances `state` by `dt` seconds and returns the pose to draw. */
export declare const advancePlayerPose: (state: GaitState, entity: Record<string, number>, origin: [number, number, number], viewYaw: number, networkPitch: number, dt: number, sequenceFrameCount: number, gait: GaitSequenceInfo | undefined) => PlayerPose;
