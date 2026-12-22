export type ViewModelAnimationLookup = {
    findAnimationSequence: (modelName: string | null, patterns: RegExp[], variant?: number) => number | null;
    findAnimationSequenceByLabel: (modelName: string | null, label: string) => number | null;
    getAnimationLabel: (modelName: string | null, sequence: number) => string | null;
};
export type ViewModelAnimationContext = {
    followedEntityIndex: number | null;
    modelName: string | null;
    lookup: ViewModelAnimationLookup;
};
export declare const isFirearmEvent: (weapon: string) => boolean;
export declare const shellModelForWeapon: (weapon: string) => "models/rshell_big.mdl" | "models/shotgunshell.mdl" | "models/pshell.mdl" | "models/rshell.mdl";
export declare const normalizeWeaponName: (name: string) => string;
export declare const weaponNameFromViewModel: (modelName: string | null) => string | undefined;
export declare const weaponNameFromEventResource: (resourceName: string | null | undefined) => string | null;
export declare class WeaponPlayback {
    private animationSequence;
    private animationSerial;
    private lastEntityAnimation;
    private lastModelName;
    private attackVariant;
    private viewModelSilenced;
    private silencerStates;
    reset(): void;
    getAnimation(): {
        sequence: number;
        serial: number;
    };
    invalidateModel(): void;
    prepareAfterSeek(modelName: string | null): void;
    prepareViewpoint(context: ViewModelAnimationContext, entityAnimation: unknown): void;
    takeAttackVariant(): number;
    setSilencerState(entityIndex: number, weapon: string, silenced: boolean, context: ViewModelAnimationContext): void;
    setAnimation(sequence: number, context: ViewModelAnimationContext, forceRestart?: boolean, inferSilencerState?: boolean): void;
    playAction(patterns: RegExp[], variant: number, context: ViewModelAnimationContext): number | null;
    syncModel(context: ViewModelAnimationContext): void;
    syncEntityAnimation(sequence: unknown, context: ViewModelAnimationContext): void;
    private inferSilencerState;
    private remapSilencerAnimation;
}
