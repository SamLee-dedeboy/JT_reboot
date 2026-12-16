// The regions the statewide vote map adds zipcodes up into, and which region a zipcode is in:
// the Delta by its own zipcodes, the rest of California by a zipcode's first three digits.
import { addTallies, emptyTally } from './votes'
import type { VoteTally, ZipcodeTally } from './votes'

export const REGION_KEYS = [
  'northern',
  'sacramento',
  'bay',
  'delta',
  'sanJoaquin',
  'centralCoast',
  'southern',
] as const
export type RegionKey = (typeof REGION_KEYS)[number]

interface Region {
  name: string
  /** The name inside a sentence. */
  inSentence: string
  /** Where its circle stands: near its middle, and clear of its neighbors' circles. */
  longitude: number
  latitude: number
}

export const REGIONS: Record<RegionKey, Region> = {
  northern: {
    name: 'Northern California',
    inSentence: 'Northern California',
    longitude: -122.4,
    latitude: 41,
  },
  sacramento: {
    name: 'Sacramento Valley',
    inSentence: 'the Sacramento Valley',
    longitude: -121.9,
    latitude: 39.3,
  },
  bay: { name: 'Bay Area', inSentence: 'the Bay Area', longitude: -122.3, latitude: 37.5 },
  delta: { name: 'Delta', inSentence: 'the Delta', longitude: -121.1, latitude: 38.15 },
  sanJoaquin: {
    name: 'San Joaquin Valley',
    inSentence: 'the San Joaquin Valley',
    longitude: -119.7,
    latitude: 36.7,
  },
  centralCoast: {
    name: 'Central Coast',
    inSentence: 'the Central Coast',
    longitude: -121,
    latitude: 35.9,
  },
  southern: {
    name: 'Southern California',
    inSentence: 'Southern California',
    longitude: -118.15,
    latitude: 34.05,
  },
}

type Range = readonly [first: number, last: number]

const inAny = (value: number, ranges: readonly Range[]) =>
  ranges.some(([first, last]) => value >= first && value <= last)

/** Towns in the Delta and Suisun Marsh, and the cities on their edge, from Antioch to Stockton. */
const DELTA_ZIPCODES: readonly Range[] = [
  [94505, 94505], // Discovery Bay
  [94509, 94509], // Antioch
  [94511, 94511], // Bethel Island
  [94513, 94514], // Brentwood, Byron
  [94531, 94531], // Antioch
  [94548, 94548], // Knightsen
  [94561, 94561], // Oakley
  [94565, 94565], // Pittsburg
  [94571, 94571], // Rio Vista
  [94585, 94585], // Suisun City
  [95201, 95219], // Stockton
  [95234, 95234], // Holt
  [95242, 95242], // Lodi, west
  [95304, 95304], // Tracy
  [95330, 95330], // Lathrop
  [95336, 95337], // Manteca
  [95376, 95378], // Tracy
  [95391, 95391], // Mountain House
  [95612, 95612], // Clarksburg
  [95615, 95615], // Courtland
  [95639, 95639], // Hood
  [95641, 95641], // Isleton
  [95680, 95680], // Ryde
  [95686, 95686], // Thornton
  [95690, 95690], // Walnut Grove
]

const PREFIXES: Record<Exclude<RegionKey, 'delta'>, readonly Range[]> = {
  northern: [
    [955, 955],
    [960, 961],
  ],
  sacramento: [[956, 959]],
  bay: [
    [940, 951],
    [954, 954],
  ],
  sanJoaquin: [
    [932, 933],
    [936, 938],
    [952, 953],
  ],
  centralCoast: [
    [934, 934],
    [939, 939],
  ],
  southern: [
    [900, 931],
    [935, 935],
  ],
}

/** The region a zipcode is in, or null outside California. */
export function regionOf(zipcode: string): RegionKey | null {
  if (inAny(Number(zipcode), DELTA_ZIPCODES)) return 'delta'
  const prefix = Number(zipcode.slice(0, 3))
  const keys = Object.keys(PREFIXES) as (keyof typeof PREFIXES)[]
  return keys.find((key) => inAny(prefix, PREFIXES[key])) ?? null
}

export interface RegionTally {
  region: RegionKey
  /** Its zipcodes, in the order given. */
  zipcodes: string[]
  tally: VoteTally
}

/** Zipcodes added up by region, the most votes first. */
export function tallyByRegion(zipcodes: readonly ZipcodeTally[]): RegionTally[] {
  return REGION_KEYS.flatMap((region) => {
    const inside = zipcodes.filter(({ zipcode }) => regionOf(zipcode) === region)
    if (inside.length === 0) return []
    return [
      {
        region,
        zipcodes: inside.map(({ zipcode }) => zipcode),
        tally: inside.reduce((sum, { tally }) => addTallies(sum, tally), emptyTally()),
      },
    ]
  }).sort((a, b) => b.tally.count - a.tally.count)
}
