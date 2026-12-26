import { StudioModel, type StudioTexture } from '../Parsers/StudioModel.ts';
/**
 * Fetches game files by their path inside the game, such as
 * `models/player/gign/gign.mdl`. Returns null when the file does not exist.
 */
export type GameFileSource = (path: string) => Promise<ArrayBuffer | null>;
/**
 * Looks a path up under each root in order, the way the engine searches
 * `cstrike` before `valve`. Roots are URLs ending without a slash.
 */
export declare const httpGameFiles: (roots: string[]) => GameFileSource;
export type LoadedStudioModel = {
    buffer: ArrayBuffer;
    /** Textures from the model, or from its companion `T.mdl` when it has none. */
    textures: StudioTexture[];
    /** The companion texture file, which also holds the skin table. */
    textureFile?: ArrayBuffer;
};
/** Caches game files and parsed models for one reel. */
export declare class ReelAssets {
    private readonly source;
    private readonly files;
    private readonly models;
    constructor(source: GameFileSource);
    /** Forgets files under `folder` that could not be read, so the next request asks for them again. */
    retryMissing(folder: string): Promise<void>;
    file(path: string): Promise<ArrayBuffer | null>;
    model(path: string): Promise<LoadedStudioModel | null>;
    /** A fresh posable instance; each drawn entity needs its own. */
    instance(path: string): Promise<{
        model: StudioModel;
        textures: StudioTexture[];
    } | null>;
}
export declare const playerModelPath: (model: string) => string;
/**
 * The model name for a body model path: `models/player/gign/gign.mdl` →
 * `gign`, and a 1.6 Competitive character such as
 * `models/16competitive/player_ct/<hash>/p.mdl` → `player_ct`.
 */
export declare const playerModelName: (path: string) => string;
/** A skin's third-person weapon model: `models/<set>/<weapon>/<hash>/p.mdl`. */
export declare const SKIN_WEAPON_MODEL: RegExp;
/**
 * Candidate first-person models for a third-person weapon model, best first:
 * an explicit mapping (skins and custom weapons, whose `v_` file lives in
 * another content-addressed folder), the stock rule `models/p_ak47.mdl` →
 * `models/v_ak47.mdl`, and a `v_` file in the same folder (`…/p.mdl` →
 * `…/v.mdl`, `…/p_x.mdl` → `…/v_x.mdl`).
 *
 * A skin kept as `models/<set>/<weapon>/<hash>/p.mdl` has its `v.mdl` under
 * another hash, which the path cannot tell. Without a mapping it takes the
 * only `v.mdl` the demo precached for that weapon, and then the stock
 * `models/v_<weapon>.mdl`, so the player at least holds the right gun.
 */
export declare const viewModelCandidates: (weaponModel: string, explicit?: ReadonlyMap<string, string>, precached?: readonly string[]) => string[];
/** Normalises a `p_` → `v_` mapping such as one from a match sidecar file. */
export declare const viewModelMap: (entries?: Record<string, string>) => Map<string, string>;
/**
 * Tries each source in order and returns the first file found: the player's
 * own game folder first, then the service's server for what it lacks.
 */
export declare const chainGameFiles: (...sources: GameFileSource[]) => GameFileSource;
