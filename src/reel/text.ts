import type { RoundMvp } from './announcement.ts'
import type { HighlightTag } from './highlight-picker.ts'

/**
 * Every phrase the reel and its timeline show a person. Pages pass their own
 * translation; the default is English.
 */
export type ReelText = {
  /** Prefix before a marker or clip, such as "Round 5 · ". */
  roundPrefix: (round: number) => string
  /** The followed player killed `victim`; `detail` comes from `weaponDetail`. */
  killed: (victim: string, detail: string) => string
  killedBy: (killer: string, detail: string) => string
  died: string
  weaponDetail: (weapon: string, headshot: boolean) => string
  bombPlanted: string
  bombDefused: string
  bombExploded: string
  tag: (tag: HighlightTag) => string
  /** A clip title from its tags (already translated) and round number. */
  clipTitle: (tags: string[], round: number) => string
  ctWin: string
  tWin: string
  noWinner: string
  /** Timeline tooltip for a round, such as "Round 5 · CT win". */
  roundTooltip: (round: number, winner: string) => string
  highlightTooltip: (index: number, title: string) => string
  clickClip: string
  clickRound: string
  /** The section being dragged; `atLimit` when it reached the maximum length. */
  sectionTooltip: (length: string, atLimit: boolean) => string
  shiftClickAdjacent: string
  sectionTooLong: (length: string) => string
  /** The game's own message, such as `#CTs_Win`, in the page's language; null keeps the English text. */
  announcement?: (token: string) => string | null
  /** The lines of the round's MVP message in the page's language; the server's English when not given. */
  roundMvp?: (mvp: RoundMvp) => string[]
}

const TAGS: Record<HighlightTag, string> = {
  ace: 'ace',
  '4k': '4k',
  '3k': '3k',
  '2k': '2k',
  clutch: 'clutch',
  knife: 'knife',
  headshots: 'headshots',
  opening: 'opening'
}

export const englishReelText: ReelText = {
  roundPrefix: (round) => `Round ${round} · `,
  killed: (victim, detail) => `killed ${victim} (${detail})`,
  killedBy: (killer, detail) => `killed by ${killer} (${detail})`,
  died: 'died',
  weaponDetail: (weapon, headshot) => `${weapon}${headshot ? ', headshot' : ''}`,
  bombPlanted: 'Bomb planted',
  bombDefused: 'Bomb defused',
  bombExploded: 'Bomb exploded',
  tag: (tag) => TAGS[tag],
  clipTitle: (tags, round) => `${tags.join(' ') || 'kills'}, round ${round}`,
  ctWin: 'CT win',
  tWin: 'T win',
  noWinner: 'no winner',
  roundTooltip: (round, winner) => `Round ${round} · ${winner}`,
  highlightTooltip: (index, title) => `Highlight ${index}: ${title}`,
  clickClip: 'click to select the clip',
  clickRound: 'click to select, Shift+click to add',
  sectionTooltip: (length, atLimit) => `Section ${length}${atLimit ? ' (5 minutes max)' : ''}`,
  shiftClickAdjacent: 'Shift+click adds only the round next to the section',
  sectionTooLong: (length) => `Can't add: the section would be ${length}, over the 5 minute limit`
}
