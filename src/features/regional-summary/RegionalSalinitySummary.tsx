import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import MapOutlinedIcon from '@mui/icons-material/MapOutlined'
import { Box, Button, IconButton, Typography } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { motion, useReducedMotion } from 'framer-motion'
import type { Map as MapboxMap } from 'mapbox-gl'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Layer, Source } from 'react-map-gl/mapbox'
import BaseMap from '@/map/BaseMap'
import {
  REGIONAL_OVERVIEW,
  REGIONAL_OVERVIEW_MAX_ZOOM,
  REGIONAL_STRATEGY_BOUNDS,
  REGIONAL_STRATEGY_CAMERAS,
} from '@/map/cameras'
import { SALINITY_MAP_STYLE } from '@/map/mapStyles'
import { jtSpacing, ranking } from '@/theme'
import { assetUrl } from '@/utils/baseUrl'
import { Segmented } from '@/ui'
import RegionalStackedTimeline from './RegionalStackedTimeline'
import { RegionalPlaceLayers, RegionalPlacePreview } from './RegionalSalinityMapParts'
import {
  filterPlacesByReleaseView,
  panRegionalPreviewIntoView,
  regionalInteractiveLayerIds,
  regionalPreviewPopupSx,
  regionalReleaseViewOptions,
  regionalTrendLabel,
  registerRegionalMapPatterns,
  scenarioOverviewBounds,
  useCuratedRegionalPlaces,
  type RegionalReleaseView,
} from './regionalSalinityMap'
import { scenarioStrategies } from './scenarioStrategies'
import { isProvisionalScenarioKey, type RegionalPlace } from './regionalSummaryData'
import { regionalMapScales } from './regionalSummaryStyles'

interface RegionalSalinitySummaryProps {
  /** Regional-summary scenario slug, e.g. `alternative-delta-outflows` for tiered outflows. */
  scenarioSlug: string
  scenarioTitle: string
  scenarioKeyOverride?: string
  seaLevelRise?: boolean
  explorerHref: string
  headingId: string
  showHeading?: boolean
}

export function SalinityResultsHeading({ id }: { id: string }) {
  return (
    <Typography id={id} variant="h2">
      Where does salinity get{' '}
      <Box component="span" sx={{ color: 'salinity.pink' }}>
        saltier
      </Box>{' '}
      and{' '}
      <Box component="span" sx={{ color: 'salinity.teal' }}>
        fresher
      </Box>
      ?
    </Typography>
  )
}

const releaseViewOptions = regionalReleaseViewOptions.map(([value, label]) => ({ value, label }))

const shastaReservoirPoint = {
  type: 'FeatureCollection' as const,
  features: [
    {
      type: 'Feature' as const,
      properties: { name: 'Shasta Reservoir' },
      geometry: { type: 'Point' as const, coordinates: [-122.42, 40.72] },
    },
  ],
}

function StrategyAssetLayers({
  scenarioSlug,
  activeSteps,
  color,
  outlineColor,
}: {
  scenarioSlug: string
  activeSteps: ReadonlySet<number>
  color: string
  outlineColor: string
}) {
  const area = (id: string, path: string, index: number) =>
    activeSteps.has(index) ? (
      <Source key={id} id={id} type="geojson" data={assetUrl(path)}>
        <Layer
          id={`${id}-fill`}
          type="fill"
          paint={{ 'fill-color': color, 'fill-opacity': 0.72 }}
        />
        <Layer
          id={`${id}-line`}
          type="line"
          paint={{ 'line-color': color, 'line-opacity': 1, 'line-width': 4 }}
        />
      </Source>
    ) : null
  const line = (id: string, path: string, index: number) =>
    activeSteps.has(index) ? (
      <Source key={id} id={id} type="geojson" data={assetUrl(path)}>
        <Layer
          id={`${id}-line`}
          type="line"
          paint={{ 'line-blur': 1, 'line-color': color, 'line-opacity': 1, 'line-width': 7 }}
        />
      </Source>
    ) : null

  if (scenarioSlug === 'eco-machine') {
    return (
      <Source
        id="summary-eco-strategy-regions"
        type="geojson"
        data={assetUrl('/data/geospatial-assets/shared/region-of-interest.geojson')}
      >
        {activeSteps.has(0) ? (
          <Layer
            id="summary-eco-strategy-fill-0"
            type="fill"
            filter={['==', ['get', 'region_id'], 'suisun_marsh']}
            paint={{ 'fill-color': color, 'fill-opacity': 0.72 }}
          />
        ) : null}
        {activeSteps.has(0) ? (
          <Layer
            id="summary-eco-strategy-line-0"
            type="line"
            filter={['==', ['get', 'region_id'], 'suisun_marsh']}
            paint={{ 'line-color': color, 'line-opacity': 1, 'line-width': 4 }}
          />
        ) : null}
        {activeSteps.has(1) ? (
          <Layer
            id="summary-eco-strategy-fill-1"
            type="fill"
            filter={['==', ['get', 'region_id'], 'franks_tract']}
            paint={{ 'fill-color': color, 'fill-opacity': 0.72 }}
          />
        ) : null}
        {activeSteps.has(1) ? (
          <Layer
            id="summary-eco-strategy-line-1"
            type="line"
            filter={['==', ['get', 'region_id'], 'franks_tract']}
            paint={{ 'line-color': color, 'line-opacity': 1, 'line-width': 4 }}
          />
        ) : null}
      </Source>
    )
  }

  if (scenarioSlug === 'new-green-watershed') {
    return (
      <>
        {activeSteps.has(0) || activeSteps.has(1) ? (
          <Source
            id="summary-ngw-strategy-habitats"
            type="geojson"
            data={assetUrl(
              '/data/geospatial-assets/scenarios/new-green-watershed/habitats.geojson',
            )}
          >
            {activeSteps.has(0) ? (
              <Layer
                id="summary-ngw-strategy-fill-0"
                type="fill"
                filter={['==', ['get', 'type'], 'soil']}
                paint={{ 'fill-color': color, 'fill-opacity': 0.72 }}
              />
            ) : null}
            {activeSteps.has(0) ? (
              <Layer
                id="summary-ngw-strategy-line-0"
                type="line"
                filter={['==', ['get', 'type'], 'soil']}
                paint={{ 'line-color': color, 'line-opacity': 1, 'line-width': 3 }}
              />
            ) : null}
            {activeSteps.has(1) ? (
              <Layer
                id="summary-ngw-strategy-fill-1"
                type="fill"
                filter={['has', 'type']}
                paint={{ 'fill-color': color, 'fill-opacity': 0.42 }}
              />
            ) : null}
            {activeSteps.has(1) ? (
              <Layer
                id="summary-ngw-strategy-line-1"
                type="line"
                filter={['has', 'type']}
                paint={{ 'line-color': color, 'line-opacity': 1, 'line-width': 3 }}
              />
            ) : null}
          </Source>
        ) : null}
      </>
    )
  }

  if (scenarioSlug === 'calling-on-reserves') {
    return (
      <>
        {activeSteps.has(0) ? (
          <Source id="summary-cor-shasta" type="geojson" data={shastaReservoirPoint}>
            <Layer
              id="summary-cor-shasta-point"
              type="circle"
              paint={{
                'circle-color': color,
                'circle-radius': 10,
                'circle-stroke-color': outlineColor,
                'circle-stroke-width': 3,
              }}
            />
          </Source>
        ) : null}
        {line(
          'summary-cor-sacramento-mainstem',
          '/data/geospatial-assets/scenarios/calling-on-reserves/sacramento-river-mainstem.geojson',
          1,
        )}
      </>
    )
  }

  if (scenarioSlug === 'bolster-and-fortify') {
    return (
      <>
        {area(
          'summary-bf-operable-gates',
          '/data/geospatial-assets/scenarios/bolster-and-fortify/operable-gates.geojson',
          0,
        )}
        {area(
          'summary-bf-levee-repair',
          '/data/geospatial-assets/scenarios/bolster-and-fortify/levee-repair.geojson',
          1,
        )}
        {line(
          'summary-bf-freshwater-pathway',
          '/data/geospatial-assets/scenarios/bolster-and-fortify/freshwater-pathway.geojson',
          2,
        )}
      </>
    )
  }

  if (scenarioSlug === 'a-tunnel') {
    return (
      <>
        {area(
          'summary-tunnel-intakes',
          '/data/geospatial-assets/scenarios/tunnel/sites.geojson',
          0,
        )}
        {line(
          'summary-tunnel-route',
          '/data/geospatial-assets/scenarios/tunnel/alignment.geojson',
          1,
        )}
      </>
    )
  }

  return null
}

function joinNames(names: string[]) {
  if (names.length <= 1) return names.join('')
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names.slice(0, -1).join(', ')}, and ${names.at(-1)}`
}

function Saltier() {
  return (
    <Box component="strong" sx={{ color: 'salinity.pink' }}>
      saltier
    </Box>
  )
}

function Fresher() {
  return (
    <Box component="strong" sx={{ color: 'salinity.teal' }}>
      fresher
    </Box>
  )
}

/** What every future's salinity differences are read against. */
function baselineFor(seaLevelRise = false) {
  return seaLevelRise ? 'business as usual with 2 feet of sea level rise' : 'business as usual'
}

/** The regional takeaways: which places get saltier, stay fresher, or shift between the two. */
function FindingSummary({ places }: { places: RegionalPlace[] }) {
  const inTrend = (trend: RegionalPlace['trend']) =>
    places.filter((place) => place.trend === trend).map((place) => place.name)
  const verb = (names: string[], one: string, many: string) => (names.length === 1 ? one : many)
  const saltier = inTrend('saltier')
  const fresher = inTrend('fresher')
  const flipping = inTrend('flipping')

  return (
    <Typography variant="body1" sx={{ color: 'base.100', maxWidth: '78ch' }}>
      {saltier.length ? (
        <>
          {joinNames(saltier)} {verb(saltier, 'gets', 'get')} <Saltier />.{' '}
        </>
      ) : null}
      {fresher.length ? (
        <>
          {joinNames(fresher)} {verb(fresher, 'stays', 'stay')} <Fresher />.{' '}
        </>
      ) : null}
      {flipping.length ? (
        <>
          {joinNames(flipping)} {verb(flipping, 'shifts', 'shift')} between <Saltier /> and{' '}
          <Fresher /> periods.{' '}
        </>
      ) : null}
      These changes arrive in particular seasons and water years rather than all year round.
    </Typography>
  )
}

const mapLegendEntries = [
  { trend: 'saltier', label: 'Saltier' },
  { trend: 'fresher', label: 'Fresher' },
  { trend: 'flipping', label: regionalTrendLabel.flipping },
] as const

/**
 * The key to the map's regions, for the trends this scenario has. Stripes match the map's.
 * Over the map's corner on wider screens; below it on phones, where it would cover the map.
 */
function MapLegend({ places }: { places: RegionalPlace[] }) {
  const { pink, teal } = useTheme().palette.salinity
  const swatches = {
    saltier: pink,
    fresher: teal,
    flipping: `repeating-linear-gradient(135deg, ${pink} 0 4px, ${teal} 4px 8px)`,
  }
  const entries = mapLegendEntries.filter(({ trend }) =>
    places.some((place) => place.trend === trend),
  )
  if (entries.length === 0) return null

  return (
    <Box
      sx={{
        position: { xs: 'static', md: 'absolute' },
        right: (theme) => theme.spacing(jtSpacing.gap.sm),
        bottom: (theme) => theme.spacing(jtSpacing.gap.sm),
        zIndex: 1,
        display: 'flex',
        flexWrap: 'wrap',
        columnGap: jtSpacing.gap.md,
        rowGap: jtSpacing.gap.xs,
        mt: { xs: jtSpacing.gap.sm, md: 0 },
        px: { md: jtSpacing.gap.sm },
        py: { md: jtSpacing.gap.xs },
        bgcolor: { md: 'translucent.darkSurface' },
        pointerEvents: 'none',
      }}
    >
      {entries.map(({ trend, label }) => (
        <Box key={trend} sx={{ display: 'flex', alignItems: 'center', gap: jtSpacing.gap.xs }}>
          <Box
            sx={{
              flex: 'none',
              width: ranking.legend.swatchWidth,
              height: 12,
              background: swatches[trend],
            }}
          />
          <Typography variant="meta" sx={{ color: 'common.white' }}>
            {label}
          </Typography>
        </Box>
      ))}
    </Box>
  )
}

const viewKeyOf = ({
  scenarioSlug,
  scenarioKeyOverride,
  seaLevelRise,
}: Pick<RegionalSalinitySummaryProps, 'scenarioSlug' | 'scenarioKeyOverride' | 'seaLevelRise'>) =>
  `${scenarioSlug}|${scenarioKeyOverride ?? ''}|${seaLevelRise ? 'rise' : 'current'}`

/**
 * The scenario results page's salinity section: a written summary, the scenario's
 * strategies, a static version of the kiosk's regional map, and every region's events
 * stacked on one simulation timeline.
 *
 * Switching scenarios keeps the section mounted: the last scenario stays on screen, dimmed,
 * until the next one's places load, then everything changes together.
 */
export default function RegionalSalinitySummary(props: RegionalSalinitySummaryProps) {
  const { places, loading, error } = useCuratedRegionalPlaces(
    props.scenarioSlug,
    props.scenarioKeyOverride,
  )
  const [shown, setShown] = useState({ props, places, error })
  if (!loading && (shown.places !== places || viewKeyOf(shown.props) !== viewKeyOf(props))) {
    setShown({ props, places, error })
  }
  // Until the next scenario loads, everything, its title too, stays on the last one.
  const viewProps = loading ? shown.props : props

  return (
    <RegionalSalinitySummaryView
      {...viewProps}
      places={loading ? shown.places : places}
      error={loading ? shown.error : error}
      pending={loading}
    />
  )
}

function RegionalSalinitySummaryView({
  scenarioSlug,
  scenarioTitle,
  scenarioKeyOverride,
  seaLevelRise = false,
  explorerHref,
  headingId,
  showHeading = true,
  places,
  error,
  pending,
}: RegionalSalinitySummaryProps & {
  places: RegionalPlace[]
  error: string | null
  /** The next scenario is loading: what shows is the last one, dimmed. */
  pending: boolean
}) {
  const theme = useTheme()
  const reduceMotion = useReducedMotion()
  const showReleaseTiming = scenarioSlug === 'calling-on-reserves' && !seaLevelRise
  const provisional = isProvisionalScenarioKey(scenarioKeyOverride)
  // Outflow variations share a slug, so their strategies are keyed by run.
  const strategies =
    (scenarioKeyOverride ? scenarioStrategies[scenarioKeyOverride] : undefined) ??
    scenarioStrategies[scenarioSlug] ??
    []
  const viewKey = viewKeyOf({ scenarioSlug, scenarioKeyOverride, seaLevelRise })
  const [releaseView, setReleaseView] = useState<RegionalReleaseView>('all')
  const mapPlaces = useMemo(
    () => (showReleaseTiming ? filterPlacesByReleaseView(places, releaseView) : places),
    [showReleaseTiming, places, releaseView],
  )
  const [previewPlaceId, setPreviewPlaceId] = useState<string | null>(null)
  const [focusedPlaceId, setFocusedPlaceId] = useState<string | null>(null)
  const [activeStrategySteps, setActiveStrategySteps] = useState<Set<number>>(() => new Set())
  const previewPlace = places.find((place) => place.id === previewPlaceId) ?? null
  const [patternsReady, setPatternsReady] = useState(false)
  const [mapCursor, setMapCursor] = useState<'default' | 'pointer'>('default')
  const mapRef = useRef<MapboxMap | null>(null)
  const overviewBounds = useMemo(() => scenarioOverviewBounds(places), [places])
  const interactiveLayerIds = useMemo(
    () => regionalInteractiveLayerIds(mapPlaces, patternsReady),
    [mapPlaces, patternsReady],
  )

  const moveToOverview = useCallback(
    (duration: number) => {
      const map = mapRef.current
      if (!map || !overviewBounds) return
      map.fitBounds(overviewBounds, {
        padding: regionalMapScales.web.overviewPadding,
        maxZoom: REGIONAL_OVERVIEW_MAX_ZOOM,
        duration,
        essential: false,
      })
    },
    [overviewBounds],
  )

  // Places load after the map, and change with the outflow variation.
  useEffect(() => {
    moveToOverview(reduceMotion ? 0 : 700)
  }, [moveToOverview, reduceMotion])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !previewPlace) return
    return panRegionalPreviewIntoView(map, reduceMotion)
  }, [previewPlace, reduceMotion])

  const selectOnMap = (placeId: string) => {
    setPreviewPlaceId(placeId)
    setFocusedPlaceId(placeId)
  }

  const focusFromTimeline = (placeId: string) => {
    setFocusedPlaceId(placeId)
    if (previewPlaceId && previewPlaceId !== placeId) setPreviewPlaceId(null)
  }

  const toggleStrategyStep = (stepIndex: number) => {
    const willActivate = !activeStrategySteps.has(stepIndex)
    setActiveStrategySteps((current) => {
      const next = new Set(current)
      if (willActivate) next.add(stepIndex)
      else next.delete(stepIndex)
      return next
    })

    const map = mapRef.current
    const bounds = REGIONAL_STRATEGY_BOUNDS[scenarioSlug]?.[stepIndex]
    const camera = REGIONAL_STRATEGY_CAMERAS[scenarioSlug]?.[stepIndex]
    if (willActivate && map && bounds) {
      map.fitBounds(bounds, {
        padding: regionalMapScales.web.overviewPadding,
        duration: reduceMotion ? 0 : 900,
        essential: false,
      })
    } else if (willActivate && map && camera) {
      map.flyTo({
        center: [camera.longitude, camera.latitude],
        zoom: camera.zoom,
        duration: reduceMotion ? 0 : 900,
        essential: false,
      })
    } else if (!willActivate && activeStrategySteps.size === 1) {
      moveToOverview(reduceMotion ? 0 : 700)
    }
  }

  // A new scenario starts with nothing selected or drawn.
  const [stateKey, setStateKey] = useState(viewKey)
  if (stateKey !== viewKey) {
    setStateKey(viewKey)
    setReleaseView('all')
    setPreviewPlaceId(null)
    setFocusedPlaceId(null)
    setActiveStrategySteps(new Set())
  }

  const ready = !error && places.length > 0
  const loading = pending && !ready
  // Content that changes with the scenario fades in when it arrives.
  const fadeIn = {
    initial: reduceMotion ? false : { opacity: 0, y: 6 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduceMotion ? 0 : 0.32, ease: 'easeOut' },
  } as const

  return (
    <Box component="section" aria-labelledby={headingId}>
      {showHeading ? (
        <Box sx={{ mb: jtSpacing.gap.md }}>
          <SalinityResultsHeading id={headingId} />
        </Box>
      ) : null}

      {/* The takeaway, then the map, with the scenario's strategies to its left when it has any;
          the timeline under them, with the explorer beside it */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(3, minmax(0, 1fr))' },
          gridTemplateAreas: {
            xs: '"head" "map" "strategies" "timeline" "side"',
            md: '"head" "strategies" "map" "timeline" "side"',
            lg: strategies.length
              ? '"head head head" "strategies map map" "timeline timeline side"'
              : '"head head head" "map map map" "timeline timeline side"',
          },
          columnGap: jtSpacing.section.sm,
          rowGap: jtSpacing.component.lg,
          alignItems: 'start',
          opacity: pending && ready ? 0.45 : 1,
          transition: reduceMotion ? 'none' : 'opacity 200ms ease',
        }}
        aria-busy={pending}
      >
        {/* The baseline, the chosen future's name, and its takeaway */}
        <Box
          sx={{
            gridArea: 'head',
            minWidth: 0,
            pt: jtSpacing.component.lg,
            borderTop: 1,
            borderColor: 'border.strong',
          }}
        >
          <Typography variant="eyebrow" component="p">
            Compared with {baselineFor(seaLevelRise)}
          </Typography>
          <Typography variant="h2" component="h3" sx={{ mt: jtSpacing.gap.xs }}>
            {scenarioTitle}
          </Typography>
          <Box key={viewKey} component={motion.div} {...fadeIn} sx={{ mt: jtSpacing.gap.sm }}>
            {loading ? (
              <Typography variant="body1" sx={{ color: 'base.100' }}>
                Loading regional findings…
              </Typography>
            ) : ready ? (
              <FindingSummary places={places} />
            ) : (
              <Typography variant="body1" sx={{ color: 'base.100' }}>
                Regional salinity results for this scenario are still being prepared.
              </Typography>
            )}
          </Box>
        </Box>

        {ready ? (
          <>
            <Box sx={{ gridArea: 'map', minWidth: 0 }}>
              <Box sx={{ position: 'relative', minWidth: 0 }}>
                {/* Over the map's corner on wider screens, so the map lines up with the strategies */}
                {showReleaseTiming ? (
                  <Box
                    sx={{
                      position: { xs: 'static', md: 'absolute' },
                      top: (theme) => theme.spacing(jtSpacing.gap.sm),
                      left: (theme) => theme.spacing(jtSpacing.gap.sm),
                      zIndex: 1,
                      width: 'fit-content',
                      maxWidth: 1,
                      mb: { xs: jtSpacing.gap.sm, md: 0 },
                      borderRadius: ranking.setToggle.radius,
                      bgcolor: 'translucent.darkSurface',
                    }}
                  >
                    <Segmented
                      label="Calling on Reserves release timing"
                      value={releaseView}
                      options={releaseViewOptions}
                      onChange={(value) => {
                        setReleaseView(value)
                        setPreviewPlaceId(null)
                      }}
                      dense
                      wrap
                    />
                  </Box>
                ) : null}
                <Box
                  sx={{
                    position: 'relative',
                    height: { xs: 420, md: 520, lg: 560 },
                    overflow: 'hidden',
                    border: 1,
                    borderColor: 'base.500',
                    ...regionalPreviewPopupSx('web'),
                  }}
                >
                  {/* Static map: regions and pins are selectable, but the camera stays put */}
                  <BaseMap
                    mapStyleUrl={SALINITY_MAP_STYLE}
                    initialViewState={REGIONAL_OVERVIEW}
                    dragPan={false}
                    dragRotate={false}
                    scrollZoom={false}
                    boxZoom={false}
                    touchZoomRotate={false}
                    touchPitch={false}
                    doubleClickZoom={false}
                    keyboard={false}
                    attributionControl={false}
                    cursor={mapCursor}
                    interactiveLayerIds={interactiveLayerIds}
                    onMouseMove={(event) =>
                      setMapCursor(event.features?.length ? 'pointer' : 'default')
                    }
                    onMouseLeave={() => setMapCursor('default')}
                    onClick={(event) => {
                      const regionId = event.features?.find((feature) => feature.properties?.id)
                        ?.properties?.id
                      if (typeof regionId === 'string') selectOnMap(regionId)
                    }}
                    onMapReady={(map) => {
                      mapRef.current = map
                      registerRegionalMapPatterns(map, theme)
                      setPatternsReady(true)
                      moveToOverview(0)
                    }}
                  >
                    <RegionalPlaceLayers
                      places={mapPlaces}
                      selectedPlaceId={previewPlaceId ?? focusedPlaceId}
                      patternsReady={patternsReady}
                      scale="web"
                      onSelectPlace={(place) => selectOnMap(place.id)}
                    />
                    <StrategyAssetLayers
                      scenarioSlug={scenarioSlug}
                      activeSteps={activeStrategySteps}
                      color={theme.palette.primary.main}
                      outlineColor={theme.palette.common.white}
                    />
                    {previewPlace ? (
                      <RegionalPlacePreview
                        scenarioSlug={scenarioSlug}
                        place={previewPlace}
                        scale="web"
                        onClose={() => setPreviewPlaceId(null)}
                      />
                    ) : null}
                  </BaseMap>
                </Box>
                <MapLegend places={mapPlaces} />
              </Box>
            </Box>

            {/* The scenario's strategies, left of the map */}
            {strategies.length ? (
              <Box
                sx={{
                  gridArea: 'strategies',
                  minWidth: 0,
                  borderTop: 3,
                  borderColor: 'primary.main',
                  pt: jtSpacing.component.md,
                }}
              >
                <Typography variant="eyebrow" component="h3" sx={{ color: 'primary.main' }}>
                  {scenarioSlug === 'alternative-delta-outflows'
                    ? 'Strategies in this variation'
                    : 'Strategies in this scenario'}
                </Typography>
                <Box
                  key={viewKey}
                  component={motion.ol}
                  {...fadeIn}
                  sx={{ listStyle: 'none', m: 0, p: 0, mt: jtSpacing.gap.sm }}
                >
                  {strategies.map((strategy, index) => (
                    <Box
                      component="li"
                      key={strategy.title}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: 'auto minmax(0, 1fr)',
                        columnGap: jtSpacing.gap.md,
                        py: jtSpacing.component.md,
                        borderTop: index ? 1 : 0,
                        borderColor: 'border.subtle',
                      }}
                    >
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <Typography variant="chartValueLarge" sx={{ color: 'primary.main' }}>
                          {String(index + 1).padStart(2, '0')}
                        </Typography>
                        {strategy.showOnMap === false ? null : (
                          <IconButton
                            size="small"
                            onClick={() => toggleStrategyStep(index)}
                            aria-label={`${activeStrategySteps.has(index) ? 'Hide' : 'Show'} ${strategy.title} on map`}
                            aria-pressed={activeStrategySteps.has(index)}
                            sx={{
                              mt: jtSpacing.gap.xs,
                              color: activeStrategySteps.has(index) ? 'base.900' : 'primary.main',
                              bgcolor: activeStrategySteps.has(index)
                                ? 'primary.main'
                                : 'transparent',
                              border: 1,
                              borderColor: 'primary.main',
                              '&:hover': {
                                bgcolor: activeStrategySteps.has(index)
                                  ? 'primary.light'
                                  : 'translucent.100',
                              },
                            }}
                          >
                            <MapOutlinedIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Box>
                      <Box>
                        <Typography variant="cardTitle" component="h4">
                          {strategy.title}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ mt: jtSpacing.gap.sm, color: 'base.100' }}
                        >
                          {strategy.description}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>
            ) : null}

            {/* Every region's events on one simulation timeline */}
            <Box
              key={viewKey}
              component={motion.div}
              {...fadeIn}
              sx={{ gridArea: 'timeline', minWidth: 0 }}
            >
              <RegionalStackedTimeline
                scenarioSlug={scenarioSlug}
                places={places}
                provisional={provisional}
                focusedPlaceId={focusedPlaceId}
                onFocusPlace={focusFromTimeline}
              />
            </Box>

            {/* Beside the timeline: the way into the explorer */}
            <Box
              sx={{
                gridArea: 'side',
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: jtSpacing.component.lg,
              }}
            >
              {/* The explorer gets its own card so the way into the full data stands out. */}
              <Box
                component="aside"
                aria-labelledby="explorer-card-title"
                sx={{
                  p: { xs: jtSpacing.component.md, md: jtSpacing.component.lg },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: jtSpacing.gap.md,
                  bgcolor: 'surface',
                  border: 1,
                  borderColor: 'primary.main',
                  borderRadius: 2,
                }}
              >
                <Typography id="explorer-card-title" variant="h4" component="h3">
                  Want to explore Delta salinity in detail?
                </Typography>
                <Typography variant="body1" sx={{ color: 'base.100' }}>
                  The salinity difference explorer compares this future with business as usual in
                  further detail: across monitoring stations over days. You can draw on the map to
                  examine the exact local salinity change over time and space. It also includes
                  D-1641 exceedance and boundary conditions to help interpret the salinity
                  differences.
                </Typography>
                <Button
                  component={Link}
                  to={explorerHref}
                  variant="contained"
                  endIcon={<ArrowForwardIcon />}
                >
                  Open salinity difference explorer
                </Button>
              </Box>
            </Box>
          </>
        ) : null}
      </Box>
    </Box>
  )
}
