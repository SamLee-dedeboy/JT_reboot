// Where a zipcode is and what its town is called, from Mapbox's geocoder: one request for the
// whole list, with the token the maps already use. A zipcode that does not exist comes back empty.
export interface ZipcodePlace {
  name: string
  longitude: number
  latitude: number
}

const BATCH_URL = 'https://api.mapbox.com/search/geocode/v6/batch'
const BATCH_MAX = 1000

interface BatchResponse {
  batch: {
    features?: {
      geometry: { coordinates: [number, number] }
      properties: { context?: { place?: { name?: string } } }
    }[]
  }[]
}

export async function findZipcodes(
  zipcodes: readonly string[],
  signal?: AbortSignal,
): Promise<Record<string, ZipcodePlace>> {
  const asked = [...new Set(zipcodes)].slice(0, BATCH_MAX)
  if (asked.length === 0) return {}
  const token = import.meta.env.VITE_MAPBOX_TOKEN
  const response = await fetch(`${BATCH_URL}?access_token=${token}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(asked.map((q) => ({ q, types: ['postcode'], country: 'us', limit: 1 }))),
    signal,
  })
  if (!response.ok) throw new Error(`Zipcode lookup failed: ${response.status}`)
  const { batch } = (await response.json()) as BatchResponse
  return Object.fromEntries(
    asked.flatMap((zipcode, i) => {
      const feature = batch[i]?.features?.[0]
      if (!feature) return []
      const [longitude, latitude] = feature.geometry.coordinates
      const name = feature.properties.context?.place?.name ?? zipcode
      return [[zipcode, { name, longitude, latitude }]]
    }),
  )
}
