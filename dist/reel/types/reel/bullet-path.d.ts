import type { ReplayFrameSample } from './replay-session.ts';
export type Vec3 = [number, number, number];
/** One bullet: where it left from and the way it flew. */
export type BulletPath = {
    from: Vec3;
    direction: Vec3;
    shooter: number;
};
/**
 * Works out where bullets went from what a recording holds of each shot: the
 * shooter's eyes and aim, the spread that shot had, and the recoil of the
 * moment. Some servers send the recoil in a unit that overflows, so that only
 * its direction is left; the amount is then rebuilt from the game's rules.
 */
export declare class BulletPaths {
    private readonly recoil;
    private readonly random;
    constructor(random?: () => number);
    clear(): void;
    of(sample: ReplayFrameSample): BulletPath[];
    private spreads;
    /** The recoil this shot leaves with; the kick it gives itself counts for the next one. */
    private kick;
}
