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
/** Advances `state` by `dt` seconds and returns the pose to draw. */
export declare const advancePlayerPose: (state: GaitState, entity: Record<string, number>, origin: [number, number, number], viewYaw: number, networkPitch: number, dt: number, sequenceFrameCount: number, gait: GaitSequenceInfo | undefined) => PlayerPose;
