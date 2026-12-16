import { describe, expect, it } from 'vitest'
import { clusterPlaces, tallyByTown, zoomStep } from './placeClusters'
import { addVote, emptyTally } from './votes'
import type { VoteShares } from './votes'

const SHARES: VoteShares = { ngw: 1, em: 0, bf: 0, cor: 0, tunnel: 0, bau: 0 }

const votes = (count: number) =>
  Array.from({ length: count }).reduce<ReturnType<typeof emptyTally>>(
    (tally) => addVote(tally, SHARES),
    emptyTally(),
  )

const town = (name: string, count: number, longitude: number, latitude: number) => ({
  place: { name, longitude, latitude },
  zipcodes: [name],
  tally: votes(count),
})

const PLACES = [
  town('Long Beach', 4, -118.19, 33.77),
  town('Los Angeles', 9, -118.24, 34.06),
  town('Pacoima', 6, -118.42, 34.26),
  town('Sacramento', 9, -121.49, 38.58),
]

const groups = (zoom: number) =>
  clusterPlaces(PLACES, zoom, 34).map(({ members }) => members.map(({ place }) => place.name))

describe('tallyByTown', () => {
  it('adds a town’s zipcodes together and leaves out those not found', () => {
    const place = { name: 'Davis', longitude: -121.7, latitude: 38.5 }
    const towns = tallyByTown(
      [
        { zipcode: '95618', tally: votes(1) },
        { zipcode: '95616', tally: votes(7) },
        { zipcode: '00000', tally: votes(3) },
      ],
      { '95616': place, '95618': { ...place, longitude: -121.6 } },
    )
    expect(towns).toHaveLength(1)
    expect(towns[0]).toMatchObject({ place, zipcodes: ['95616', '95618'] })
    expect(towns[0].tally.count).toBe(8)
  })
})

describe('clusterPlaces', () => {
  it('adds neighbors together when zoomed out, around the one with the most votes', () => {
    expect(groups(6)).toEqual([['Los Angeles', 'Pacoima', 'Long Beach'], ['Sacramento']])
  })

  it('splits them as the map zooms in', () => {
    expect(groups(9)).toHaveLength(PLACES.length)
  })

  it('keeps every vote at every zoom', () => {
    for (const zoom of [4, 6, 7.5, 12]) {
      const total = clusterPlaces(PLACES, zoom, 34).reduce((sum, { tally }) => sum + tally.count, 0)
      expect(total).toBe(28)
    }
  })
})

describe('zoomStep', () => {
  it('rounds out to the half level', () => {
    expect([6, 6.49, 6.5, 6.99].map(zoomStep)).toEqual([6, 6, 6.5, 6.5])
  })
})
