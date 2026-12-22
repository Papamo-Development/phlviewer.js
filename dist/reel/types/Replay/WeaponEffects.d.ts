export type BrassSpawn = {
    modelName: string;
    position: [number, number, number];
    velocity: [number, number, number];
    yaw: number;
    seed: number;
};
export type Vector3 = [number, number, number];
export type WeaponShot = {
    source: Vector3;
    direction: Vector3;
    shooterIndex: number;
    tick: number;
};
type WeaponEvent = {
    index: number;
    tick?: number;
    packetIndex?: number;
    delta?: Record<string, any>;
};
type WeaponEntity = Record<string, any>;
export declare const resolveWeaponEventEntityIndex: (event: WeaponEvent, entities: any[]) => number | null;
export declare const weaponEventSeed: (event: WeaponEvent, currentTick: number, entityIndex: number) => number;
export declare const weaponEventOrigin: (event: WeaponEvent, entity: WeaponEntity) => Vector3 | null;
export declare const buildWeaponMuzzleEffects: (event: WeaponEvent, weapon: string, entityIndex: number, entity: WeaponEntity, currentTick: number) => {
    muzzlePosition: Vector3;
    brass: BrassSpawn;
} | null;
export declare const buildWeaponShot: (event: WeaponEvent, entityIndex: number, entity: WeaponEntity, followedEntityIndex: number | null, currentTick: number) => WeaponShot | null;
export declare const rayHitsPlayer: (origin: number[], direction: number[], maximumDistance: number, shooterIndex: number, entities: any[]) => number | null;
export {};
