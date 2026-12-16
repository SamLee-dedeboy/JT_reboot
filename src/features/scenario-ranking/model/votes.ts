// The public vote on the ranking page. A visitor splits a fixed number of points among the
// six scenarios; their vote is stored as each scenario's share of those points (summing to
// 1) with the time it was cast. The tally is the sum of every vote's shares.
//
// firestore.rules (repository root) enforces the same shape on the server; keep its key
// list in step with VOTE_KEYS (votes.test.ts checks).
import { SCENARIO_KEYS } from './criteria'

export const VOTE_KEYS = SCENARIO_KEYS
export type VoteKey = (typeof VOTE_KEYS)[number]

/** Points a visitor splits among the scenarios: shares are in tenths. */
export const VOTE_POINTS = 10

/** How far a vote's shares may sum from 1, for floating-point rounding. */
export const SHARE_TOLERANCE = 1e-6

/** The longest comment a visitor can leave, in characters; firestore.rules enforces it too. */
export const COMMENT_MAX = 280

/** A zipcode's votes are shown on their own only once this many people there have voted. */
export const MIN_PLACE_VOTES = 3

/** Points per scenario on the ballot. */
export type Allocation = Record<VoteKey, number>
/** Share per scenario in a stored vote: 0 to 1, summing to 1. */
export type VoteShares = Record<VoteKey, number>

export interface VoteTally {
  /** Votes cast. */
  count: number
  /** Each scenario's summed shares; divided by count, its share of all votes. */
  totals: VoteShares
  /**
   * How many votes gave each scenario any water at all: people, not water. Null when the
   * counts could not be read (the tally of water still stands).
   */
  voters: Record<VoteKey, number> | null
}

/** What a visitor may add to a vote; both are optional, and both are public. */
export interface VoteDetails {
  zipcode?: string
  comment?: string
}

/** A comment, with its vote. */
export interface VoteComment {
  id: string
  comment: string
  zipcode?: string
  shares: VoteShares
}

/** The votes from one zipcode. */
export interface ZipcodeTally {
  zipcode: string
  tally: VoteTally
}

/** What people who shared a zipcode or a comment told us. */
export interface VoteVoices {
  zipcodes: ZipcodeTally[]
  /** Null when they could not be read. */
  comments: VoteComment[] | null
}

const byKey = (value: (key: VoteKey) => number) =>
  Object.fromEntries(VOTE_KEYS.map((key) => [key, value(key)])) as Record<VoteKey, number>

export const emptyAllocation = (): Allocation => byKey(() => 0)
export const emptyTally = (): VoteTally => ({
  count: 0,
  totals: byKey(() => 0),
  voters: byKey(() => 0),
})

export const pointsUsed = (allocation: Allocation) =>
  VOTE_KEYS.reduce((sum, key) => sum + allocation[key], 0)

export const toShares = (allocation: Allocation): VoteShares =>
  byKey((key) => allocation[key] / VOTE_POINTS)

/** The same check the server rules make: every scenario, each 0–1, summing to 1. */
export function isValidShares(value: unknown): value is VoteShares {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  let sum = 0
  for (const key of VOTE_KEYS) {
    const share = record[key]
    if (typeof share !== 'number' || !Number.isFinite(share) || share < 0 || share > 1) {
      return false
    }
    sum += share
  }
  return Math.abs(sum - 1) < SHARE_TOLERANCE
}

export function addVote(tally: VoteTally, shares: VoteShares): VoteTally {
  const { voters } = tally
  return {
    count: tally.count + 1,
    totals: byKey((key) => tally.totals[key] + shares[key]),
    voters: voters && byKey((key) => voters[key] + (shares[key] > 0 ? 1 : 0)),
  }
}

export function addTallies(a: VoteTally, b: VoteTally): VoteTally {
  const { voters } = a
  const others = b.voters
  return {
    count: a.count + b.count,
    totals: byKey((key) => a.totals[key] + b.totals[key]),
    voters: voters && others && byKey((key) => voters[key] + others[key]),
  }
}

/** A scenario's share of all votes, 0–1 (0 before anyone votes). */
export const shareOfVotes = (tally: VoteTally, key: VoteKey) =>
  tally.count === 0 ? 0 : tally.totals[key] / tally.count

export const isZipcode = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9]{5}$/.test(value)

/** The details worth storing: a whole zipcode and a comment with something in it. */
export function cleanDetails({ zipcode, comment }: VoteDetails): VoteDetails {
  const text = comment?.trim().slice(0, COMMENT_MAX).trim()
  return { ...(isZipcode(zipcode) && { zipcode }), ...(text && { comment: text }) }
}

/** Votes grouped by zipcode, the most votes first. Votes without a valid one are left out. */
export function tallyByZipcode(
  votes: readonly { zipcode?: unknown; shares: VoteShares }[],
): ZipcodeTally[] {
  const tallies = new Map<string, VoteTally>()
  for (const { zipcode, shares } of votes) {
    if (!isZipcode(zipcode)) continue
    tallies.set(zipcode, addVote(tallies.get(zipcode) ?? emptyTally(), shares))
  }
  return [...tallies]
    .map(([zipcode, tally]) => ({ zipcode, tally }))
    .sort((a, b) => b.tally.count - a.tally.count || a.zipcode.localeCompare(b.zipcode))
}

/** The scenarios with the most water: one, or several when they tie. */
export function favorites(shares: VoteShares): VoteKey[] {
  const most = Math.max(...VOTE_KEYS.map((key) => shares[key]))
  return VOTE_KEYS.filter((key) => most - shares[key] < SHARE_TOLERANCE)
}
