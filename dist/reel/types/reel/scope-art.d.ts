import { type ScopeArt } from './crosshair.ts';
/**
 * Loads the scope from the game files. `legacy` is CS 1.3, which has the
 * eight sprites; CS 1.6 has the four `scope_arc` pictures. A game folder that
 * lacks them gives null there and the scope falls back to a drawn lens.
 */
export declare const loadScopeArt: (file: (path: string) => Promise<ArrayBuffer | null>, legacy: boolean) => Promise<ScopeArt>;
