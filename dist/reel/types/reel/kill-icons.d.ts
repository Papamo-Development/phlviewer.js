export { killIconName, parseHudText } from './effect-rules.ts';
type IconCanvas = HTMLCanvasElement | OffscreenCanvas;
export type KillIcon = {
    image: IconCanvas;
    width: number;
    height: number;
};
/** Kill icons by HUD sprite name, such as `d_ak47` and `d_headshot`. */
export type KillIcons = ReadonlyMap<string, KillIcon>;
/**
 * Loads the HUD sprites the reel draws, tinted in the HUD colour: death
 * notice icons and HUD pieces from `sprites/hud.txt`, and each weapon's ammo
 * icon from `sprites/weapon_<name>.txt` as `ammo_<name>`.
 */
export declare const loadKillIcons: (file: (path: string) => Promise<ArrayBuffer | null>, weapons?: readonly string[]) => Promise<KillIcons>;
