import { describe, expect, it } from 'vitest'
import {
  VOTE_KEYS,
  VOTE_POINTS,
  COMMENT_MAX,
  addVote,
  cleanDetails,
  emptyAllocation,
  emptyTally,
  favorites,
  isValidShares,
  shareOfVotes,
  tallyByZipcode,
  toShares,
} from './votes'
import type { VoteShares } from './votes'
import rules from '../../../../firestore.rules?raw'

describe('votes', () => {
  it('turns any full split of the points into shares the rules accept', () => {
    const allocation = emptyAllocation()
    allocation.ngw = 3
    allocation.em = 2
    allocation.bf = 1
    allocation.cor = 1
    allocation.tunnel = 1
    allocation.bau = 2
    expect(isValidShares(toShares(allocation))).toBe(true)

    for (const key of VOTE_KEYS) {
      const single = emptyAllocation()
      single[key] = VOTE_POINTS
      expect(isValidShares(toShares(single))).toBe(true)
    }
  })

  it('rejects a partial split, a negative share and a missing scenario', () => {
    const partial = emptyAllocation()
    partial.ngw = VOTE_POINTS - 1
    expect(isValidShares(toShares(partial))).toBe(false)
    expect(isValidShares({ ...toShares(emptyAllocation()), ngw: 1.2, em: -0.2 })).toBe(false)
    const missing: Partial<VoteShares> = { ...toShares(emptyAllocation()), ngw: 1 }
    delete missing.bau
    expect(isValidShares(missing)).toBe(false)
  })

  it('tallies shares and reports each scenario’s share of all votes', () => {
    let tally = emptyTally()
    tally = addVote(tally, { ...toShares(emptyAllocation()), ngw: 1 })
    tally = addVote(tally, { ...toShares(emptyAllocation()), ngw: 0.5, em: 0.5 })
    expect(tally.count).toBe(2)
    expect(shareOfVotes(tally, 'ngw')).toBeCloseTo(0.75)
    expect(shareOfVotes(tally, 'em')).toBeCloseTo(0.25)
    expect(tally.voters).toMatchObject({ ngw: 2, em: 1, bf: 0 })
  })

  it('keeps a whole zipcode and a trimmed comment, and drops anything else', () => {
    expect(cleanDetails({ zipcode: '02134', comment: '  Fix the levees.  ' })).toEqual({
      zipcode: '02134',
      comment: 'Fix the levees.',
    })
    expect(cleanDetails({ zipcode: '9561', comment: '   ' })).toEqual({})
    expect(cleanDetails({ comment: 'a'.repeat(COMMENT_MAX + 5) }).comment).toHaveLength(COMMENT_MAX)
  })

  it('groups votes by zipcode, the most votes first', () => {
    const all = (key: 'ngw' | 'em') => ({ ...toShares(emptyAllocation()), [key]: 1 })
    const places = tallyByZipcode([
      { zipcode: '95616', shares: all('ngw') },
      { zipcode: '95814', shares: all('ngw') },
      { zipcode: '95814', shares: all('em') },
      { shares: all('em') },
      { zipcode: 'x', shares: all('em') },
    ])
    expect(places.map(({ zipcode, tally }) => [zipcode, tally.count])).toEqual([
      ['95814', 2],
      ['95616', 1],
    ])
  })

  it('names every scenario tied for the most water', () => {
    const none = toShares(emptyAllocation())
    expect(favorites({ ...none, ngw: 0.7, em: 0.3 })).toEqual(['ngw'])
    expect(favorites({ ...none, ngw: 0.4, em: 0.4, bau: 0.2 })).toEqual(['ngw', 'em'])
  })

  it('matches the scenario keys and comment length firestore.rules accepts', () => {
    const extras = ['timestamp', 'zipcode', 'comment']
    const lists = [...rules.matchAll(/has(?:Only|All)\(\[([^\]]*)\]\)/g)].map(
      (match: RegExpMatchArray) =>
        match[1]
          .split(',')
          .map((key) => key.trim().replaceAll("'", ''))
          .filter((key) => !extras.includes(key))
          .sort(),
    )
    expect(lists).toHaveLength(4)
    for (const list of lists) expect(list).toEqual([...VOTE_KEYS].sort())
    expect(rules).toContain(`size() <= ${COMMENT_MAX}`)
  })
})
