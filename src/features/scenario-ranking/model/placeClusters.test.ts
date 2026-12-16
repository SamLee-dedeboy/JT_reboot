import { describe, expect, it } from 'vitest'
import { clusterPlaces, zoomStep } from './placeClusters'
import { addVote, emptyTally } from './votes'
import type { VoteShares } from './votes'

const SHARES: VoteShares = { ngw: 1, em: 0, bf: 0, cor: 0, tunnel: 0, bau: 0 }

const votes = (count: number) =>
  Array.from({ length: count }).reduce<ReturnType<typeof emptyTally>>(
    (tally) => addVote(tally, SHARES),
    emptyTally(),
  )

const located = (zipcode: string, count: number, longitude: number, latitude: number) => ({
  zipcode,
  place: { name: zipcode, longitude, latitude },
  tally: votes(count),
})

const PLACES = [
  located('90802', 4, -118.19, 33.77),
  located('90012', 9, -118.24, 34.06),
  located('91331', 6, -118.42, 34.26),
  located('95616', 7, -121.8, 38.55),
  located('95618', 1, -121.72, 38.54),
]

const groups = (zoom: number) =>
  clusterPlaces(PLACES, zoom, 34).map(({ members }) => members.map(({ zipcode }) => zipcode))

describe('clusterPlaces', () => {
  it('adds neighbors together when zoomed out, around the one with the most votes', () => {
    expect(groups(6)).toEqual([
      ['90012', '91331', '90802'],
      ['95616', '95618'],
    ])
  })

  it('splits them down to single zipcodes as the map zooms in, even those with one vote', () => {
    expect(groups(10)).toHaveLength(PLACES.length)
  })

  it('keeps every vote at every zoom', () => {
    for (const zoom of [4, 6, 7.5, 12]) {
      const total = clusterPlaces(PLACES, zoom, 34).reduce((sum, { tally }) => sum + tally.count, 0)
      expect(total).toBe(27)
    }
  })
})

describe('zoomStep', () => {
  it('rounds out to the half level', () => {
    expect([6, 6.49, 6.5, 6.99].map(zoomStep)).toEqual([6, 6, 6.5, 6.5])
  })
})
