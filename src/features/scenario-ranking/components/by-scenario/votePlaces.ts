// The circles on the vote map for a zoom: regions when the whole state is in view, then
// nearby zipcodes added together, down to a circle per zipcode.
import { VOTE_REGIONS_BELOW, VOTE_ZOOM_SPAN } from '@/map/cameras'
import { clusterPlaces } from '../../model/placeClusters'
import type { LocatedTally } from '../../model/placeClusters'
import { REGIONS, regionOf, tallyByRegion } from '../../model/voteRegions'
import type { MapBounds } from '@/map/cameras'
import type { ZipcodeTally } from '../../model/votes'
import type { ZipcodePlace } from '../../model/zipcodePlaces'
import { peopleLabel } from './voteDisplay'
import type { VotePlace } from './voteDisplay'

type Found = Record<string, ZipcodePlace>

/** Towns named after a head count before the rest are counted. */
const TOWNS_NAMED = 5

const andList = new Intl.ListFormat('en', { type: 'conjunction' })

/** "31 people from Los Angeles, Pacoima, and 3 more places" */
function townsDetail(count: number, towns: readonly string[]) {
  const more = towns.length - TOWNS_NAMED
  const list = towns.slice(0, TOWNS_NAMED)
  if (more > 0) list.push(`${more} more ${more === 1 ? 'place' : 'places'}`)
  return `${peopleLabel(count)} from ${andList.format(list)}`
}

const townsIn = (located: readonly LocatedTally[]) => [
  ...new Set(located.map(({ place }) => place.name)),
]

/** Zipcodes the geocoder found, with where they are. */
const locate = (zipcodes: readonly ZipcodeTally[], found: Found): LocatedTally[] =>
  zipcodes.flatMap((item) => {
    const place = found[item.zipcode]
    return place ? [{ ...item, place }] : []
  })

/** A range around its own middle, no narrower or wider than a zoomed-in view should be. */
function span(values: readonly number[], { min, max }: { min: number; max: number }) {
  const first = Math.min(...values)
  const last = Math.max(...values)
  const half = Math.min(Math.max((last - first) * VOTE_ZOOM_SPAN.margin, min), max) / 2
  const middle = (first + last) / 2
  return [middle - half, middle + half] as const
}

/** The view that splits a circle into what it holds, or null when it is down to one zipcode. */
function breakdownOf(located: readonly LocatedTally[]): VotePlace['breakdown'] {
  if (located.length < 2) return null
  const [west, east] = span(
    located.map(({ place }) => place.longitude),
    VOTE_ZOOM_SPAN.longitude,
  )
  const [south, north] = span(
    located.map(({ place }) => place.latitude),
    VOTE_ZOOM_SPAN.latitude,
  )
  return {
    into: townsIn(located).length > 1 ? 'places' : 'zipcodes',
    bounds: [
      [west, south],
      [east, north],
    ],
  }
}

function regionPlaces(zipcodes: readonly ZipcodeTally[], found: Found): VotePlace[] {
  return tallyByRegion(zipcodes).map(({ region, zipcodes: inside, tally }) => {
    const located = locate(
      zipcodes.filter(({ zipcode }) => inside.includes(zipcode)),
      found,
    )
    const towns = townsIn(located)
    return {
      ...REGIONS[region],
      id: region,
      detail: towns.length > 0 ? townsDetail(tally.count, towns) : peopleLabel(tally.count),
      zipcodes: inside,
      breakdown: breakdownOf(located),
      tally,
    }
  })
}

function zipcodePlaces(
  zipcodes: readonly ZipcodeTally[],
  found: Found,
  zoom: number,
  reach: number,
): VotePlace[] {
  const inState = zipcodes.filter(({ zipcode }) => regionOf(zipcode) !== null)
  const clusters = clusterPlaces(locate(inState, found), zoom, reach)
  const circlesNamed = new Map<string, number>()
  for (const { members } of clusters) {
    const { name } = members[0].place
    circlesNamed.set(name, (circlesNamed.get(name) ?? 0) + 1)
  }
  return clusters.map(({ members, tally }) => {
    const [{ zipcode, place }] = members
    const towns = townsIn(members)
    // Only a town split into several circles needs its zipcodes, to tell them apart.
    const split = (circlesNamed.get(place.name) ?? 0) > 1
    const base = split ? `${place.name} ${zipcode}` : place.name
    const area = towns.length > 1 || (split && members.length > 1)
    return {
      ...place,
      id: zipcode,
      name: area ? `${base} area` : base,
      inSentence: area ? `the ${base} area` : base,
      detail:
        towns.length > 1
          ? townsDetail(tally.count, towns)
          : members.length > 1
            ? `${peopleLabel(tally.count)} from ${members.length} zipcodes`
            : peopleLabel(tally.count),
      zipcodes: members.map((member) => member.zipcode),
      breakdown: breakdownOf(members),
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
    : zipcodePlaces(zipcodes, found, zoom, reach)

export const within = (
  [[west, south], [east, north]]: MapBounds,
  { longitude, latitude }: { longitude: number; latitude: number },
) => longitude >= west && longitude <= east && latitude >= south && latitude <= north
