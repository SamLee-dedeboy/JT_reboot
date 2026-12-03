import { useEffect, useState } from 'react'
import type { Geometry } from 'geojson'
import { assetUrl } from '@/utils/baseUrl'

export interface RegionalPattern {
  id: string
  candidateType: string
  direction: 'saltier' | 'fresher' | null
  patternType: string | null
  startDate: string | null
  endDate: string | null
  durationDays: number | null
  qualifyingDays: number | null
  baselineEc: number | null
  scenarioEc: number | null
  differenceEc: number | null
  differencePct: number | null
  stationCount: number | null
  stationAgreement: number | null
  stationCoverage: number | null
  thresholdEc: number | null
  additionalThresholdDays: number | null
  sustainedReversals: number | null
  reversalsPerYear: number | null
  reviewStatus: string
  reviewNote: string
  proposedDisplayRegion: string
  broaderStoryGroup: string
  releaseTimingLabel?: string
  relatedReleaseIds?: string[]
  analysisProvenance?: string
}

export interface RegionalPlace {
  id: string
  name: string
  coordinates: [number, number]
  geographyScale: string
  geometryStatus: string
  geometryNote: string
  geometry: Geometry | null
  trend: 'saltier' | 'fresher' | 'flipping' | 'unclear'
  patterns: RegionalPattern[]
}

interface ScenarioPatterns {
  label: string
  places: RegionalPlace[]
}

interface RegionalSummaryDataset {
  generatedAt: string
  sourceRecordCount: number
  scenarios: Record<string, ScenarioPatterns>
}

const scenarioKeyBySlug: Record<string, string> = {
  'bolster-and-fortify': 'bolster',
  'eco-machine': 'ecomachine',
  'new-green-watershed': 'newgreen',
  'calling-on-reserves': 'reserve',
  'alternative-delta-outflows': 'schism_run16_plus30pct_outflow',
}

/** Rule-selected patterns awaiting review live apart from the approved set. */
export const isProvisionalScenarioKey = (scenarioKey?: string) =>
  Boolean(scenarioKey?.startsWith('provisional_'))

export function useRegionalPlaces(scenarioSlug: string, scenarioKeyOverride?: string) {
  // A request is the scenario and its data key: outflow variations share one slug.
  const requestKey = `${scenarioSlug}|${scenarioKeyOverride ?? ''}`
  const [result, setResult] = useState<{
    requestKey: string | null
    places: RegionalPlace[]
    error: string | null
  }>({ requestKey: null, places: [], error: null })

  useEffect(() => {
    const controller = new AbortController()

    const dataFile = isProvisionalScenarioKey(scenarioKeyOverride)
      ? 'pattern-list-provisional.json'
      : 'pattern-list.json'
    fetch(assetUrl(`/data/patterns/${dataFile}`), {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Pattern data request failed (${response.status})`)
        return response.json() as Promise<RegionalSummaryDataset>
      })
      .then((dataset) => {
        const scenarioKey = scenarioKeyOverride ?? scenarioKeyBySlug[scenarioSlug]
        const scenarioPlaces = scenarioKey ? (dataset.scenarios[scenarioKey]?.places ?? []) : []
        setResult({
          requestKey,
          places:
            scenarioSlug === 'alternative-delta-outflows'
              ? scenarioPlaces.filter((place) => place.id !== 'montezuma_slough')
              : scenarioPlaces,
          error: null,
        })
      })
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return
        setResult({
          requestKey,
          places: [],
          error: reason instanceof Error ? reason.message : 'Pattern data could not be loaded.',
        })
      })

    return () => controller.abort()
  }, [requestKey, scenarioKeyOverride, scenarioSlug])

  const loading = result.requestKey !== requestKey
  return {
    places: loading ? [] : result.places,
    /** The last places loaded, kept while the next request loads so views can fade across. */
    previousPlaces: result.places,
    loading,
    error: loading ? null : result.error,
  }
}
