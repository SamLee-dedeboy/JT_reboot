// The home hero's map on its own: a breakpoint-tuned framing of the salinity front
// (Carquinez Strait into the western Delta) with the 155-frame salinity animation
// playing over the hero style, and the ocean beyond the model filled in. HeroMap places
// it under the title.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Map as MapboxMap } from 'mapbox-gl'
import { Box, useTheme, type Theme } from '@mui/material'
import BaseMap from '../BaseMap'
import HeroSalinityLayer from './HeroSalinityLayer'
import { HERO_CAMERA_BY_BREAKPOINT } from '../cameras'
import { HERO_SALINITY_PAIRS } from './heroSalinityFrames'
import { HERO_MAP_STYLE } from '../mapStyles'
import { Layer, Source } from 'react-map-gl/mapbox'
import { map } from '@/theme'
import { assetUrl } from '@/utils/baseUrl'

/**
 * The Pacific and Monterey Bay beyond the salinity model, in the marine (euhaline) color.
 * Built by scripts/build-hero-ocean.mjs from the basemap's water, so it follows the coast.
 * It sits under the salinity layers in their own marine color, so the 85% salinity ocean
 * over it reads as the same color and the model's edge never shows.
 */
const HERO_OCEAN_URL = assetUrl('/data/geospatial-assets/shared/hero-ocean.geojson')
const HERO_OCEAN_SOURCE_ID = 'hero-ocean-source'
const HERO_OCEAN_LAYER_ID = 'hero-ocean-fill'

interface HeroSalinityMapProps {
  /** Milliseconds between salinity frames. */
  intervalMs?: number
  /**
   * Called once, when the basemap, the ocean and the first salinity frame have loaded, so
   * the hero can lift its loading screen.
   */
  onReady?: () => void
}

/** The breakpoint for the map's own width, so the framing follows the hero, not the window. */
function getHeroBreakpoint(width: number, theme: Theme): keyof typeof HERO_CAMERA_BY_BREAKPOINT {
  const { values } = theme.breakpoints
  if (width >= values.xl) return 'xl'
  if (width >= values.lg) return 'lg'
  if (width >= values.md) return 'md'
  if (width >= values.sm) return 'sm'
  return 'xs'
}

/** The hero framing for a container of this size: bounds plus padding in pixels. */
function heroFit(width: number, height: number, theme: Theme) {
  const { bounds, padding } = HERO_CAMERA_BY_BREAKPOINT[getHeroBreakpoint(width, theme)]
  return {
    bounds,
    padding: {
      top: Math.round(padding.top * height),
      bottom: Math.round(padding.bottom * height),
      left: Math.round(padding.left * width),
      right: Math.round(padding.right * width),
    },
  }
}

function fitHeroCamera(map: MapboxMap, theme: Theme) {
  const { clientWidth: width, clientHeight: height } = map.getContainer()
  if (!width || !height) return
  const { bounds, padding } = heroFit(width, height, theme)
  map.fitBounds(bounds, { padding, duration: 0 })
}

/** The first salinity tileset: the one frame 0 draws from. */
const FIRST_SALINITY_SOURCE_ID = HERO_SALINITY_PAIRS[0].sourceId
/** The tilesets for later frames, which may still be loading when the loader lifts. */
const LATER_SALINITY_SOURCE_IDS = new Set(HERO_SALINITY_PAIRS.slice(1).map((pair) => pair.sourceId))

export default function HeroSalinityMap({ intervalMs = 100, onReady }: HeroSalinityMapProps) {
  const theme = useTheme()
  const containerRef = useRef<HTMLDivElement>(null)
  const [initialView, setInitialView] = useState<ReturnType<typeof heroFit>>()
  const [mapObj, setMapObj] = useState<MapboxMap | null>(null)
  const [firstLabelLayerId, setFirstLabelLayerId] = useState<string>()

  // Measure the hero before the map mounts, so the map opens on the hero framing. Opening
  // on a wider view and refitting after load made Mapbox fetch and draw that view's tiles
  // first, and its load event waited on them.
  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container || initialView) return
    const { clientWidth: width, clientHeight: height } = container
    if (width && height) setInitialView(heroFit(width, height, theme))
  }, [initialView, theme])

  const handleMapReady = useCallback(
    (map: MapboxMap) => {
      fitHeroCamera(map, theme)
      setMapObj(map)
      const labelLayerId = map.getStyle().layers?.find((layer) => layer.type === 'symbol')?.id
      setFirstLabelLayerId((current) => (current === labelLayerId ? current : labelLayerId))
    },
    [theme],
  )

  const handleMapStyleData = useCallback((map: MapboxMap) => {
    const labelLayerId = map.getStyle().layers?.find((layer) => layer.type === 'symbol')?.id
    setFirstLabelLayerId((current) => (current === labelLayerId ? current : labelLayerId))
  }, [])

  // Refit when the hero changes size (rotation, window resize), so the subject stays clear
  // of the title.
  useEffect(() => {
    if (!mapObj) return
    const refit = () => fitHeroCamera(mapObj, theme)
    mapObj.on('resize', refit)
    return () => {
      mapObj.off('resize', refit)
    }
  }, [mapObj, theme])

  // Ready once every source but the later salinity tilesets has loaded: the basemap, the
  // ocean and the tileset frame 0 draws from. The later tilesets stream in while the
  // animation plays, so waiting on them (or on `idle`, which a repainting animation never
  // reaches) would hold the loader up for seconds. Checked on every render: the last
  // `sourcedata` event can come before the sources report loaded.
  useEffect(() => {
    if (!mapObj || !onReady) return
    const check = () => {
      if (!mapObj.getSource(FIRST_SALINITY_SOURCE_ID) || !mapObj.getSource(HERO_OCEAN_SOURCE_ID)) {
        return
      }
      const sourceIds = Object.keys(mapObj.getStyle().sources ?? {})
      const ready = sourceIds
        .filter((id) => !LATER_SALINITY_SOURCE_IDS.has(id))
        .every((id) => mapObj.isSourceLoaded(id))
      if (!ready) return
      mapObj.off('render', check)
      onReady()
    }
    mapObj.on('render', check)
    check()
    return () => {
      mapObj.off('render', check)
    }
  }, [mapObj, onReady])

  return (
    <Box ref={containerRef} sx={{ width: '100%', height: '100%' }}>
      {initialView && (
        <BaseMap
          initialViewState={{
            bounds: initialView.bounds,
            fitBoundsOptions: { padding: initialView.padding },
          }}
          mapStyleUrl={HERO_MAP_STYLE}
          interactive={false}
          fadeDuration={0}
          onMapReady={handleMapReady}
          onMapStyleData={handleMapStyleData}
        >
          {/* Added first, so the salinity layers land above it. */}
          <Source id={HERO_OCEAN_SOURCE_ID} type="geojson" data={HERO_OCEAN_URL}>
            <Layer
              id={HERO_OCEAN_LAYER_ID}
              type="fill"
              beforeId={firstLabelLayerId}
              paint={{ 'fill-color': map.salinityAnimation.euhaline, 'fill-antialias': true }}
            />
          </Source>
          <HeroSalinityLayer map={mapObj} intervalMs={intervalMs} beforeId={firstLabelLayerId} />
        </BaseMap>
      )}
    </Box>
  )
}
