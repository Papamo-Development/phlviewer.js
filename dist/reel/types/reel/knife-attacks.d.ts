/** HLTV omits first-person knife animations, but records the attack sounds. */
export type KnifeAttack = {
    time: number;
    entityIndex: number;
    action: 'slash' | 'stab-hit' | 'stab-miss';
};
type AttackSound = {
    time: number;
    entityIndex: number;
    name: string;
    pitch: number;
    stop: boolean;
};
export declare const knifeAttackFromSound: (sound: AttackSound) => KnifeAttack | null;
/** Sounds can decode ahead of the picture; deliver each attack only when it lands. */
export declare class KnifeAttacks {
    private pending;
    add(sound: AttackSound): void;
    take(time: number): KnifeAttack[];
    reset(): void;
}
/** Stock knives and skins use these labels instead of a firearm's shoot1. */
export declare const knifeAttackSequence: (labels: readonly string[], action: KnifeAttack["action"], variant: number) => number | null;
export {};
