export declare const removeEntitiesWithoutReplacement: (entities: any[], entityStates: any[], removedEntityIndices?: number[]) => void;
export declare const isPlayerEntityIndex: (entityIndex: number, maxPlayers: number) => boolean;
export declare const mergeEntityState: (baseline: any, previous: any, delta: any) => any;
export declare const isPlausiblePlayerEntityDelta: (previous: any, delta: any) => boolean;
