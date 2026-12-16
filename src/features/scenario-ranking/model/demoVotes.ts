// Made-up votes and comments for the demo backend, so the results can be worked on without a
// vote project. A build with a project, and every production build, leaves them out.
import { VOTE_KEYS, VOTE_POINTS } from './votes'
import type { VoteComment, VoteShares } from './votes'

/** One jar's parts by scenario, in VOTE_KEYS order, as shares. */
const shares = (parts: readonly number[]) =>
  Object.fromEntries(VOTE_KEYS.map((key, i) => [key, parts[i] / VOTE_POINTS])) as VoteShares

/** Deals a place's parts out a jar at a time, so each voter pours into only a few futures. */
const jars = (voters: number, parts: readonly number[]) => {
  const poured = parts.flatMap((count, i) => Array<number>(count).fill(i))
  return Array.from({ length: voters }, (_, voter) => {
    const jar = poured.slice(voter * VOTE_POINTS, (voter + 1) * VOTE_POINTS)
    return shares(VOTE_KEYS.map((_, i) => jar.filter((part) => part === i).length))
  })
}

/** A zipcode, its voters, and the parts they poured between them: ngw, em, bf, cor, tunnel, bau. */
const PLACES: [zipcode: string | undefined, voters: number, parts: number[]][] = [
  ['95616', 6, [27, 14, 4, 9, 3, 3]],
  ['95814', 9, [31, 17, 11, 20, 5, 6]],
  ['95690', 4, [6, 4, 20, 2, 0, 8]],
  ['94571', 3, [5, 6, 13, 3, 0, 3]],
  ['95202', 8, [14, 12, 28, 15, 2, 9]],
  ['94509', 5, [12, 18, 11, 6, 1, 2]],
  ['94110', 11, [41, 29, 7, 20, 8, 5]],
  ['95112', 4, [8, 5, 3, 6, 14, 4]],
  ['95350', 3, [3, 1, 6, 8, 3, 9]],
  ['94585', 3, [8, 15, 3, 3, 0, 1]],
  ['93702', 5, [12, 8, 5, 17, 6, 2]],
  ['90012', 9, [17, 13, 4, 28, 22, 6]],
  ['91331', 6, [22, 13, 2, 14, 6, 3]],
  ['90291', 5, [13, 19, 2, 10, 4, 2]],
  ['90802', 4, [6, 5, 3, 9, 13, 4]],
  ['91101', 4, [9, 4, 3, 16, 6, 2]],
  ['95618', 1, [10, 0, 0, 0, 0, 0]],
  [undefined, 12, [38, 26, 16, 22, 8, 10]],
]

export const DEMO_VOTES: { zipcode?: string; shares: VoteShares }[] = PLACES.flatMap(
  ([zipcode, voters, parts]) => jars(voters, parts).map((jar) => ({ zipcode, shares: jar })),
)

const COMMENTS: [zipcode: string | undefined, parts: number[], comment: string][] = [
  ['95690', [2, 0, 8, 0, 0, 0], 'Our levee is the only thing between the house and the river.'],
  ['94110', [7, 3, 0, 0, 0, 0], 'Restoring the headwaters helps everyone downstream.'],
  ['94585', [0, 10, 0, 0, 0, 0], 'I grew up fishing the marsh. I want it to come back.'],
  ['95202', [0, 0, 6, 4, 0, 0], 'Drinking water has to stay fresh in dry years.'],
  ['95112', [0, 0, 0, 2, 8, 0], 'We depend on this water too.'],
  ['95616', [5, 5, 0, 0, 0, 0], 'It takes the longest, but it fixes the cause.'],
  [undefined, [0, 0, 0, 10, 0, 0], 'Use the reservoirs we already have.'],
  ['90012', [0, 0, 0, 6, 4, 0], 'Our taps depend on the Delta too, so plan for the dry years.'],
  ['91331', [8, 2, 0, 0, 0, 0], 'Los Angeles should use less so the rivers can have more.'],
  ['90802', [0, 0, 0, 3, 7, 0], 'One earthquake could cut off our water. That worries me most.'],
  ['95350', [0, 0, 0, 0, 0, 10], 'I don’t trust any of the big plans yet.'],
]

export const DEMO_COMMENTS: VoteComment[] = COMMENTS.map(([zipcode, parts, comment], i) => ({
  id: String(i),
  zipcode,
  comment,
  shares: shares(parts),
}))
