// What the vote page's parts share: the ballot's order, each scenario's name, and how shares read.
import { DRILL_SCENARIOS } from '../../model/criteria'
import { VOTE_KEYS, VOTE_POINTS, favorites } from '../../model/votes'
import type { VoteKey, VoteTally } from '../../model/votes'
import type { MapBounds } from '@/map/cameras'
import { ranking } from '@/theme'

/**
 * Business as Usual leads the ballot, as the future the others are measured against. Its
 * story page is not part of the vote, so its card's story link stays disabled.
 */
export const BALLOT: readonly VoteKey[] = ['bau', ...VOTE_KEYS.filter((key) => key !== 'bau')]

export const SCENARIO_NAME = Object.fromEntries(
  DRILL_SCENARIOS.map((s) => [s.key, s.name]),
) as Record<VoteKey, string>

export const percent = (share: number) => `${Math.round(share * 100)}%`

/** The zipcode field, so the form can return a visitor to it when it needs fixing. */
export const ZIPCODE_FIELD_ID = 'vote-zipcode'

/** The results' map and comments, so the vote's summary can lead there on small screens. */
export const RESULTS_MAP_ID = 'vote-places'

export const partsLabel = (parts: number) =>
  `${parts.toLocaleString()} ${parts === 1 ? 'part' : 'parts'}`

export const peopleLabel = (count: number) =>
  `${count.toLocaleString()} ${count === 1 ? 'person' : 'people'}`

/** Everyone's water in a scenario, in parts: each jar holds VOTE_POINTS of them. */
export const everyonesParts = (tally: VoteTally, key: VoteKey) =>
  Math.round(tally.totals[key] * VOTE_POINTS)

/** The futures with the most water in a tally: one, or several when they tie. */
export const favoritesOf = (tally: VoteTally) => favorites(tally.totals)

/** The one future shown as having the most water so far, or null before anyone votes. */
export const leaderOf = (tally: VoteTally): VoteKey | null =>
  tally.count > 0
    ? BALLOT.reduce((best, key) => (tally.totals[key] > tally.totals[best] ? key : best))
    : null

const andList = new Intl.ListFormat('en', { type: 'conjunction' })
export const namesOf = (keys: readonly VoteKey[]) =>
  andList.format(keys.map((key) => SCENARIO_NAME[key]))

/** A circle on the vote map: a zipcode, or several added up as a town, an area or a region. */
export interface VotePlace {
  id: string
  name: string
  /** Its name inside a sentence: "the Bay Area". */
  inSentence: string
  /** Who voted there, in words. */
  detail: string
  zipcodes: string[]
  /** The view that splits it into what it holds; null for a single zipcode. */
  breakdown: { into: 'places' | 'zipcodes'; bounds: MapBounds } | null
  longitude: number
  latitude: number
  tally: VoteTally
}

/** The glass every tank and the jar are drawn with. */
export const glassSx = {
  position: 'relative',
  boxSizing: 'border-box',
  border: ranking.vote.glassWidth,
  borderStyle: 'solid',
  borderColor: ranking.vote.glass,
  bgcolor: 'base.900',
  overflow: 'hidden',
} as const
