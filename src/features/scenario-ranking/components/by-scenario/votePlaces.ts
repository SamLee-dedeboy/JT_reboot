// The circles on the vote map for a zoom: regions when the whole state is in view, then towns
// with their close neighbors added in, then towns on their own.
import { VOTE_REGIONS_BELOW, VOTE_ZOOM_SPAN } from '@/map/cameras'
import type { MapBounds } from '@/map/cameras'
import { clusterPlaces, tallyByTown } from '../../model/placeClusters'
import type { TownTally } from '../../model/placeClusters'
import { REGIONS, regionOf, tallyByRegion } from '../../model/voteRegions'
import { MIN_PLACE_VOTES } from '../../model/votes'
import type { ZipcodeTally } from '../../model/votes'
import type { ZipcodePlace } from '../../model/zipcodePlaces'
import type { VotePlace } from './voteDisplay'

type Found = Record<string, ZipcodePlace>

/** Towns named after a head count before the rest are counted. */
const TOWNS_NAMED = 5

const andList = new Intl.ListFormat('en', { type: 'conjunction' })

const peopleLabel = (count: number) => `${count.toLocaleString()} people`

/** "31 people from Los Angeles, Pacoima, and 3 more places" */
function townsDetail(count: number, towns: readonly string[]) {
  if (towns.length === 0) return peopleLabel(count)
  const more = towns.length - TOWNS_NAMED
  const list = towns.slice(0, TOWNS_NAMED)
  if (more > 0) list.push(`${more} more ${more === 1 ? 'place' : 'places'}`)
  return `${peopleLabel(count)} from ${andList.format(list)}`
}

const namesIn = (towns: readonly TownTally[]) => towns.map(({ place }) => place.name)

/** A range around its own middle, no narrower or wider than a zoomed-in view should be. */
function span(values: readonly number[], { min, max }: { min: number; max: number }) {
  const first = Math.min(...values)
  const last = Math.max(...values)
  const half = Math.min(Math.max((last - first) * VOTE_ZOOM_SPAN.margin, min), max) / 2
  const middle = (first + last) / 2
  return [middle - half, middle + half] as const
}

/** The view that splits a circle into its places, or null when it has none to show. */
function breakdownBounds(towns: readonly TownTally[]): MapBounds | null {
  if (towns.length < 2 || !towns.some(({ tally }) => tally.count >= MIN_PLACE_VOTES)) {
    return null
  }
  const [west, east] = span(
    towns.map(({ place }) => place.longitude),
    VOTE_ZOOM_SPAN.longitude,
  )
  const [south, north] = span(
    towns.map(({ place }) => place.latitude),
    VOTE_ZOOM_SPAN.latitude,
  )
  return [
    [west, south],
    [east, north],
  ]
}

function regionPlaces(zipcodes: readonly ZipcodeTally[], found: Found): VotePlace[] {
  return tallyByRegion(zipcodes)
    .filter(({ tally }) => tally.count >= MIN_PLACE_VOTES)
    .map(({ region, zipcodes: inside, tally }) => {
      const towns = tallyByTown(
        zipcodes.filter(({ zipcode }) => inside.includes(zipcode)),
        found,
      )
      return {
        ...REGIONS[region],
        id: region,
        detail: townsDetail(tally.count, namesIn(towns)),
        zipcodes: inside,
        breakdown: breakdownBounds(towns),
        tally,
      }
    })
}

function townPlaces(
  zipcodes: readonly ZipcodeTally[],
  found: Found,
  zoom: number,
  reach: number,
): VotePlace[] {
  const inState = zipcodes.filter(({ zipcode }) => regionOf(zipcode) !== null)
  return clusterPlaces(tallyByTown(inState, found), zoom, reach)
    .filter(({ tally }) => tally.count >= MIN_PLACE_VOTES)
    .map(({ members, tally }) => {
      const [{ place }] = members
      const area = members.length > 1
      return {
        ...place,
        id: place.name,
        name: area ? `${place.name} area` : place.name,
        inSentence: area ? `the ${place.name} area` : place.name,
        detail: townsDetail(tally.count, area ? namesIn(members) : []),
        zipcodes: members.flatMap((town) => town.zipcodes),
        breakdown: breakdownBounds(members),
        tally,
      }
    })
}

/** What a circle stands for at a zoom. */
export const placeUnit = (zoom: number) => (zoom < VOTE_REGIONS_BELOW ? 'region' : 'place')

export type PlaceUnit = ReturnType<typeof placeUnit>

/** The circles at a zoom, the most votes first. Those closer than `reach` pixels are one. */
export const placesAt = (
  zipcodes: readonly ZipcodeTally[],
  found: Found,
  zoom: number,
  reach: number,
) =>
  placeUnit(zoom) === 'region'
    ? regionPlaces(zipcodes, found)
    : townPlaces(zipcodes, found, zoom, reach)

export const within = (
  [[west, south], [east, north]]: MapBounds,
  { longitude, latitude }: { longitude: number; latitude: number },
) => longitude >= west && longitude <= east && latitude >= south && latitude <= north
