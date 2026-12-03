// The upstream habitats map from the New Green Watershed story (forests, meadows and
// floodplains across the watershed's sub-regions). From lg up it is a column beside the
// opening sections, pinned below the navbar while the text scrolls; below lg it fills the
// full-screen map dialog (`fill`). The landscape picked
// above the acreage chart is highlighted here, dimming the other two.
import { Box } from '@mui/material'
import { NavigationControl } from 'react-map-gl/mapbox'
import BaseMap from '@/map/BaseMap'
import { STORY_MAX_BOUNDS, UPSTREAM_WATERSHED_BOUNDS } from '@/map/cameras'
import { SALINITY_MAP_STYLE } from '@/map/mapStyles'
import Layers from '@/map/scenarios/Layers'
import Legend from '@/map/scenarios/Legend'
import { navigation } from '@/theme'
import { HABITAT_META } from './habitats'
import type { Landscape } from './types'

const SCENARIO_SLUG = 'new-green-watershed'
const pinTop = navigation.pageRailTop

/** The story map's selection key for a landscape (see the upstream layers in map/scenarios/config). */
const selectionKey = (landscape: Landscape) => `upstream-${HABITAT_META[landscape].priority}`

export default function WatershedMap({
  highlighted,
  fill = false,
}: {
  highlighted: Landscape | null
  /** Fill the parent (the map dialog) rather than pin as a column. */
  fill?: boolean
}) {
  const selected = highlighted ? selectionKey(highlighted) : null

  return (
    <Box
      sx={{
        ...(fill
          ? { height: 1 }
          : {
              position: 'sticky',
              top: pinTop,
              height: `calc(100dvh - ${pinTop}px - 24px)`,
              minHeight: 420,
              borderRadius: 1,
              border: 1,
              borderColor: 'base.400',
            }),
        overflow: 'hidden',
        bgcolor: 'base.700',
        '& .mapboxgl-ctrl-bottom-left': { display: 'none' },
      }}
      aria-label="Map of upstream forests, meadows and floodplains in the watershed"
    >
      <Box sx={{ position: 'relative', height: 1 }}>
        <BaseMap
          initialViewState={{
            bounds: UPSTREAM_WATERSHED_BOUNDS,
            fitBoundsOptions: { padding: { top: 8, bottom: 8, left: 8, right: 8 } },
          }}
          mapStyleUrl={SALINITY_MAP_STYLE}
          maxBounds={STORY_MAX_BOUNDS}
          dragRotate={false}
          scrollZoom={false}
        >
          <Layers
            scenarioSlug={SCENARIO_SLUG}
            showAdaptationLayers
            selectedHabitatType={selected}
            visibilityScope="statewide"
          />
          <NavigationControl position="bottom-right" showCompass={false} />
        </BaseMap>
        <Legend
          scenarioSlug={SCENARIO_SLUG}
          visibilityScope="statewide"
          selectedHabitatType={selected}
        />
      </Box>
    </Box>
  )
}
