import { teamOfModel } from './effect-rules.ts'

/** Seconds the picture stays with the followed player after they die. */
export const DEATH_VIEW_TIME = 3

type SeatPlayer = { entityIndex: number; alive: boolean; model: string }

/**
 * The player a frame is seen and heard through. It is the followed player while
 * they are alive, and for the first seconds after they die, as in the game.
 * After that, or while they are not in the match yet, it is a living teammate,
 * or else any living player, kept until that player dies too.
 *
 * The picture and the sound walk through the match separately, so each keeps
 * its own seat.
 */
export class ViewSeat {
  private aliveAt = Number.NEGATIVE_INFINITY
  private standIn: number | null = null
  /** The followed player's side at a demo time; asked only when a new stand-in is needed. */
  private readonly teamAt: (time: number) => string | null

  constructor(teamAt: (time: number) => string | null) {
    this.teamAt = teamAt
  }

  at(players: readonly SeatPlayer[], followed: number, time: number): number {
    const alive = (slot: number): boolean => players.some((player) => player.entityIndex === slot && player.alive)
    if (alive(followed)) {
      this.aliveAt = time
      this.standIn = null
      return followed
    }
    const sinceAlive = time - this.aliveAt
    if (sinceAlive >= 0 && sinceAlive < DEATH_VIEW_TIME) return followed
    if (this.standIn !== null && alive(this.standIn)) return this.standIn
    const team = this.teamAt(time)
    const living = players.filter((player) => player.alive && player.entityIndex !== followed)
    const choice = living.find((player) => team !== null && teamOfModel(player.model) === team) ?? living[0]
    this.standIn = choice?.entityIndex ?? null
    return this.standIn ?? followed
  }
}
