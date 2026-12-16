import { describe, expect, it } from 'vitest'
import { regionOf, tallyByRegion } from './voteRegions'
import { VOTE_KEYS, tallyByZipcode } from './votes'
import type { VoteKey, VoteShares } from './votes'

const all = (key: VoteKey) =>
  Object.fromEntries(VOTE_KEYS.map((each) => [each, each === key ? 1 : 0])) as VoteShares

describe('regionOf', () => {
  it('puts Delta towns in the Delta and their neighbors in their own region', () => {
    expect(['94571', '95202', '95690', '94509'].map(regionOf)).toEqual(Array(4).fill('delta'))
    expect(regionOf('94110')).toBe('bay')
    expect(regionOf('95814')).toBe('sacramento')
    expect(regionOf('95350')).toBe('sanJoaquin')
    expect(regionOf('90012')).toBe('southern')
    expect(regionOf('93940')).toBe('centralCoast')
    expect(regionOf('96001')).toBe('northern')
  })

  it('places every California prefix, and nothing outside the state', () => {
    for (let prefix = 900; prefix <= 961; prefix += 1) {
      // 909 is not in use; it falls inside Southern California's range.
      expect(regionOf(`${prefix}01`)).not.toBeNull()
    }
    expect(regionOf('89501')).toBeNull()
    expect(regionOf('97201')).toBeNull()
  })
})

describe('tallyByRegion', () => {
  it('adds a region’s zipcodes together, the most votes first, and leaves out other states', () => {
    const regions = tallyByRegion(
      tallyByZipcode([
        { zipcode: '94110', shares: all('ngw') },
        { zipcode: '95202', shares: all('bf') },
        { zipcode: '94571', shares: all('em') },
        { zipcode: '10001', shares: all('em') },
      ]),
    )
    expect(regions.map(({ region, tally }) => [region, tally.count])).toEqual([
      ['delta', 2],
      ['bay', 1],
    ])
    expect(regions[0].tally.totals.bf).toBe(1)
    expect(regions[0].tally.voters?.em).toBe(1)
    expect(regions[0].zipcodes).toEqual(['94571', '95202'])
  })
})
