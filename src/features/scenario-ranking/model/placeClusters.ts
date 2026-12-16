// Adds zipcodes up into towns, and nearby towns together so their circles on the vote map never pile up: the further out
// the map, the more each circle holds. Distances are in pixels of the whole map at a zoom, so
// moving the map sideways never regroups anything.
import { addTallies } from './votes'
import type { VoteTally, ZipcodeTally } from './votes'
import type { ZipcodePlace } from './zipcodePlaces'

export interface TownTally {
  /** Where its circle stands: its zipcode with the most votes. */
  place: ZipcodePlace
  zipcodes: string[]
  tally: VoteTally
}

export interface PlaceCluster {
  /** Its towns, the most votes first. The circle stands on the first. */
  members: TownTally[]
  tally: VoteTally
}

const mostVotesFirst = (a: TownTally, b: TownTally) =>
  b.tally.count - a.tally.count || a.place.name.localeCompare(b.place.name)

/** Zipcodes added up by town, the most votes first. Those not found on the map are left out. */
export function tallyByTown(
  zipcodes: readonly ZipcodeTally[],
  found: Record<string, ZipcodePlace>,
): TownTally[] {
  const towns = new Map<string, TownTally>()
  for (const { zipcode, tally } of [...zipcodes].sort((a, b) => b.tally.count - a.tally.count)) {
    const place = found[zipcode]
    if (!place) continue
    const town = towns.get(place.name)
    towns.set(
      place.name,
      town
        ? {
            place: town.place,
            zipcodes: [...town.zipcodes, zipcode],
            tally: addTallies(town.tally, tally),
          }
        : { place, zipcodes: [zipcode], tally },
    )
  }
  return [...towns.values()].sort(mostVotesFirst)
}

/** Mapbox's world is this many pixels wide at zoom 0, and doubles with each zoom level. */
const WORLD_PIXELS = 512

/** Where a point is on the Web Mercator map at a zoom, in pixels. */
function worldPoint({ longitude, latitude }: ZipcodePlace, zoom: number) {
  const size = WORLD_PIXELS * 2 ** zoom
  const y = Math.log(Math.tan(Math.PI / 4 + (latitude * Math.PI) / 360))
  return { x: (longitude / 360 + 0.5) * size, y: (0.5 - y / (2 * Math.PI)) * size }
}

/** Circles regroup every half zoom level, rounded out so that none overlap in between. */
export const zoomStep = (zoom: number) => Math.floor(zoom * 2) / 2

/** Each town joins the nearest larger one within `reach` pixels, or starts its own circle. */
export function clusterPlaces(
  towns: readonly TownTally[],
  zoom: number,
  reach: number,
): PlaceCluster[] {
  const clusters: (PlaceCluster & { x: number; y: number })[] = []
  for (const item of [...towns].sort(mostVotesFirst)) {
    const { x, y } = worldPoint(item.place, zoom)
    let nearest: PlaceCluster | undefined
    let closest = reach
    for (const cluster of clusters) {
      const distance = Math.hypot(cluster.x - x, cluster.y - y)
      if (distance < closest) {
        nearest = cluster
        closest = distance
      }
    }
    if (nearest) {
      nearest.members.push(item)
      nearest.tally = addTallies(nearest.tally, item.tally)
    } else {
      clusters.push({ members: [item], tally: item.tally, x, y })
    }
  }
  return clusters
    .map(({ members, tally }) => ({ members, tally }))
    .sort((a, b) => b.tally.count - a.tally.count)
}
