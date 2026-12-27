/** The weapons a player in this model sequence can hold; empty when the pose shows none, as in a flinch. */
export declare const weaponsOfSequence: (sequence: number) => readonly string[];
export type SlotShot = {
    time: number;
    weapon: string;
};
/**
 * The weapon a living player most likely holds when the recording does not
 * say. The pose narrows it to a few weapons; the player's nearest shot with
 * one of them decides, first within this life and then in the whole match.
 * `skinned` are the weapons that have a skin on this server: only those can
 * be the hidden one. Null when the pose shows no weapon.
 */
export declare const likelyWeapon: (options: {
    sequence: number;
    time: number;
    shots: readonly SlotShot[];
    /** When this player slot died, in order. */
    deaths: readonly number[];
    skinned: ReadonlySet<string>;
    team: "ct" | "terrorist" | null;
}) => string | null;
/** The held models of weapon skins a server precached, by weapon. */
export declare const skinHeldModels: (modelNames: readonly string[]) => Map<string, string[]>;
/** The model to draw for a worked-out weapon: its skin when the match has only one, else the stock gun. */
export declare const heldModelOf: (weapon: string, skins: ReadonlyMap<string, readonly string[]>) => string;
