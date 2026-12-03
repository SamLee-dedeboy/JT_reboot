import type { ScenarioChapter } from '@/content/scenarios'
import { chart } from '@/theme'

type Highlight = NonNullable<ScenarioChapter['highlights']>[number]
export type UpstreamHabitat = NonNullable<Highlight['exploreHabitat']>

/** Each upstream landscape's color, as on the watershed page. */
export const upstreamHabitatColor: Record<UpstreamHabitat, string> = {
  forest: chart.watershed.habitat.forests.base,
  meadow: chart.watershed.habitat.meadows.base,
  floodplain: chart.watershed.habitat.floodplains.base,
}

/** The map selection for an upstream landscape; the story map's config uses the same keys. */
export const upstreamSelectionKey = (habitat: UpstreamHabitat) => `upstream-${habitat}`
