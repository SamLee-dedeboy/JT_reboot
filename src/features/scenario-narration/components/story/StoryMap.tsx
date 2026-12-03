import { Box } from '@mui/material'
import { NavigationControl } from 'react-map-gl/mapbox'
import BaseMap from '@/map/BaseMap'
import Annotations from '@/map/scenarios/Annotations'
import AreaLabels from '@/map/scenarios/AreaLabels'
import Camera from '@/map/scenarios/Camera'
import Layers from '@/map/scenarios/Layers'
import Legend from '@/map/scenarios/Legend'
import SalinitySnapshot from '@/map/scenarios/SalinitySnapshot'
import { getConfig } from '@/map/scenarios/config'
import { SALINITY_MAP_STYLE } from '@/map/mapStyles'
import type { ScenarioContent } from '@/content/scenarios'
import { navigation } from '@/theme'
import useMapState from './useMapState'

/** Where the map column pins: under the story's sticky header. */
const headerBottom = navigation.storyHeaderBottom

/**
 * The story's map; the chapters' scroll position and selections drive it. From lg up it is
 * the sticky column beside the story (`column`); below lg it fills the sheet or preview
 * that holds it (`fill`).
 */
export default function StoryMap({
  scenario,
  selectedHabitatType,
  layout = 'column',
  showLegend = true,
  showTerritories = false,
}: {
  scenario: ScenarioContent
  selectedHabitatType: string | null
  /** The Tribal territories are switched on (from the eco-cultural chapter): the map shows the watershed with them. */
  showTerritories?: boolean
  layout?: 'column' | 'fill'
  /** Off where the holder lists the map's sites itself, or has no room for a key. */
  showLegend?: boolean
}) {
  const mapConfig = getConfig(scenario.slug)
  const scrolledState = useMapState(mapConfig)
  // Scrolling sets the view; a highlight only dims the other layers in it
  const mapState =
    showTerritories && mapConfig.territoriesToggle
      ? { scope: 'statewide-ecocultural' as const, showAdaptationLayers: true }
      : scrolledState
  const showAdaptationLayers =
    mapConfig.legendActivation === 'always' ||
    mapState.showAdaptationLayers ||
    selectedHabitatType != null
  const cameraBounds =
    (selectedHabitatType ? mapConfig.selectionBounds?.[selectedHabitatType] : undefined) ??
    mapConfig.bounds[mapState.scope] ??
    mapConfig.bounds.delta

  const fill = layout === 'fill'

  return (
    <Box
      id="map-features"
      sx={
        fill
          ? { height: 1 }
          : { position: 'sticky', top: headerBottom, scrollMarginTop: headerBottom }
      }
    >
      <Box
        aria-label={`Interactive map for ${scenario.title}`}
        sx={{
          height: fill
            ? 1
            : {
                lg: `calc(100dvh - ${headerBottom.lg}px)`,
                xl: `calc(100dvh - ${headerBottom.xl}px)`,
              },
          position: 'relative',
          overflow: 'hidden',
          borderRadius: fill ? 0 : 1,
          border: fill ? 0 : 1,
          borderColor: 'base.400',
          bgcolor: 'base.700',
          '& .mapboxgl-ctrl-bottom-left': { display: 'none' },
        }}
      >
        <BaseMap
          initialViewState={mapConfig.initialViewState}
          mapStyleUrl={mapConfig.mapStyleUrl ?? SALINITY_MAP_STYLE}
          interactive={mapConfig.interactive}
          dragPan={mapConfig.interactive}
          dragRotate={false}
          scrollZoom={mapConfig.interactive}
          touchZoomRotate={mapConfig.interactive}
          maxBounds={mapConfig.maxBounds}
        >
          {cameraBounds && (
            <Camera bounds={cameraBounds} topClearance={mapConfig.legendClearance} />
          )}
          {mapConfig.salinitySnapshotFrame != null && (
            <SalinitySnapshot frame={mapConfig.salinitySnapshotFrame} />
          )}
          <Layers
            scenarioSlug={scenario.slug}
            showAdaptationLayers={showAdaptationLayers}
            selectedHabitatType={selectedHabitatType}
            visibilityScope={mapState.scope}
          />
          {mapConfig.annotations && <Annotations {...mapConfig.annotations} />}
          {mapConfig.areaLabels && (
            <AreaLabels
              labels={mapConfig.areaLabels}
              visible={showAdaptationLayers && mapState.scope === 'delta'}
              selectedHabitatType={selectedHabitatType}
            />
          )}
          {mapConfig.showNavigationControl && (
            <NavigationControl position="bottom-right" showCompass={false} />
          )}
        </BaseMap>
        {showLegend && !mapConfig.hideLegend && (
          <Legend
            scenarioSlug={scenario.slug}
            visibilityScope={mapState.scope}
            visible={showAdaptationLayers}
            selectedHabitatType={selectedHabitatType}
          />
        )}
      </Box>
    </Box>
  )
}
