import { vec3 } from 'gl-matrix';
export type StudioTexture = {
    name: string;
    flags: number;
    width: number;
    height: number;
    data: Uint8Array;
};
export type StudioMesh = {
    textureIndex: number;
    vertices: Float32Array;
    positions: Float32Array;
    boneIndices: Uint8Array;
};
type StudioBone = {
    name: string;
    parent: number;
    values: Float32Array;
    scales: Float32Array;
};
type StudioAttachment = {
    bone: number;
    origin: vec3;
};
type StudioSequenceEvent = {
    frame: number;
    event: number;
    options: string;
};
type StudioSequence = {
    label: string;
    fps: number;
    flags: number;
    frameCount: number;
    blendCount: number;
    animationIndex: number;
    linearMovement: vec3;
    events: StudioSequenceEvent[];
};
export declare class StudioModel {
    name: string;
    textures: StudioTexture[];
    meshes: StudioMesh[];
    sequences: StudioSequence[];
    private view;
    private bytes;
    private bones;
    private attachments;
    private lastBoneTransforms;
    constructor(name: string, textures: StudioTexture[], meshes: StudioMesh[], sequences: StudioSequence[], bones: StudioBone[], attachments: StudioAttachment[], buffer: ArrayBuffer);
    private animationValue;
    private animationPoses;
    private blendPoses;
    private bonePoses;
    private boneTransforms;
    updateVertices(sequenceIndex: number, time: number): void;
    updateVerticesAtFrame(sequenceIndex: number, frame: number, gaitSequenceIndex?: number, gaitFrame?: number, blendValues?: readonly [number, number]): void;
    updateVerticesMerged(parentModel: StudioModel, sequenceIndex?: number, frame?: number): void;
    getAttachmentPosition(index: number, output?: vec3): import("gl-matrix").IndexedCollection | null;
    private skinVertices;
    static parse(name: string, buffer: ArrayBuffer, textureFile?: ArrayBuffer): StudioModel;
}
export {};
