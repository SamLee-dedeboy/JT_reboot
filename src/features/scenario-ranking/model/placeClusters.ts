// Adds nearby zipcodes together so their circles on the vote map never pile up: the further out
// the map, the more each circle holds, down to a circle per zipcode. Distances are in pixels of the whole map at a zoom, so
// moving the map sideways never regroups anything.
import { addTallies } from './votes'
import type { VoteTally, ZipcodeTally } from './votes'
import type { ZipcodePlace } from './zipcodePlaces'

export interface LocatedTally extends ZipcodeTally {
  place: ZipcodePlace
}

export interface PlaceCluster {
  /** Its zipcodes, the most votes first. The circle stands on the first. */
  members: LocatedTally[]
  tally: VoteTally
}

const mostVotesFirst = (a: LocatedTally, b: LocatedTally) =>
  b.tally.count - a.tally.count || a.zipcode.localeCompare(b.zipcode)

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

/** Each zipcode joins the nearest larger one within `reach` pixels, or starts its own circle. */
export function clusterPlaces(
  located: readonly LocatedTally[],
  zoom: number,
  reach: number,
): PlaceCluster[] {
  const clusters: (PlaceCluster & { x: number; y: number })[] = []
  for (const item of [...located].sort(mostVotesFirst)) {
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
