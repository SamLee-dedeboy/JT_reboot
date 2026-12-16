import { Box, ButtonBase, Stack, Typography, useMediaQuery } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import type { Map as MapboxMap } from 'mapbox-gl'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Layer, Marker, NavigationControl, Source } from 'react-map-gl/mapbox'
import BaseMap from '@/map/BaseMap'
import type { MapBounds } from '@/map/cameras'
import Camera from '@/map/scenarios/Camera'
import { SALINITY_MAP_STYLE } from '@/map/mapStyles'
import { jtSpacing, ranking } from '@/theme'
import { Icon } from '@/ui'
import { focusRing } from '@/ui/focusRing'
import { assetUrl } from '@/utils/baseUrl'
import { zoomStep } from '../../model/placeClusters'
import { CORNER_REACH, placeLabels } from '../../model/placeLabels'
import type { LabelSide } from '../../model/placeLabels'
import type { VoteKey } from '../../model/votes'
import { favoritesOf, namesOf, peopleLabel } from './voteDisplay'
import type { VotePlace } from './voteDisplay'

const { vote } = ranking
const { circle, label, list, zoomButtons, mapHeight } = vote.places

type Size = keyof typeof circle

/** What the map shows: how far in it is, and the ground clear of the list. */
export interface MapView {
  zoom: number
  bounds: MapBounds
}

/** A circle's width grows with its voters, up to the place with the most of them. */
const circleWidth = (voters: number, most: number, size: Size) =>
  circle[size].min + (circle[size].max - circle[size].min) * (voters / most)

const mostVoters = (places: readonly VotePlace[]) =>
  Math.max(1, ...places.map(({ tally }) => tally.count))

/** A corner label starts this far across its circle's box, plus half the gap. */
const corner = `calc(${50 + 50 * CORNER_REACH}% + ${label.gap / 2}px)`

/** Where each label sits against its circle. */
const LABEL_SX: Record<LabelSide, object> = {
  right: { left: `calc(100% + ${label.gap}px)`, top: '50%', transform: 'translateY(-50%)' },
  left: {
    right: `calc(100% + ${label.gap}px)`,
    top: '50%',
    transform: 'translateY(-50%)',
    textAlign: 'right',
  },
  below: {
    top: `calc(100% + ${label.gap}px)`,
    left: '50%',
    transform: 'translateX(-50%)',
    textAlign: 'center',
  },
  above: {
    bottom: `calc(100% + ${label.gap}px)`,
    left: '50%',
    transform: 'translateX(-50%)',
    textAlign: 'center',
  },
  belowRight: { left: corner, top: corner },
  belowLeft: { right: corner, top: corner, textAlign: 'right' },
  aboveRight: { left: corner, bottom: corner },
  aboveLeft: { right: corner, bottom: corner, textAlign: 'right' },
}

/** The circles name their own places, so the basemap's names would only crowd them. */
function hidePlaceNames(map: MapboxMap) {
  for (const { id, type } of map.getStyle()?.layers ?? []) {
    if (type === 'symbol') map.setLayoutProperty(id, 'visibility', 'none')
  }
}

function viewOf(map: MapboxMap, listWidth: number): MapView {
  const { clientWidth: width, clientHeight: height } = map.getContainer()
  const southWest = map.unproject([listWidth, height])
  const northEast = map.unproject([width, 0])
  return {
    zoom: zoomStep(map.getZoom()),
    bounds: [
      [southWest.lng, southWest.lat],
      [northEast.lng, northEast.lat],
    ],
  }
}

/** Each place's label side for the map as it is framed now, clear of the list and the buttons. */
function labelSides(map: MapboxMap, places: readonly VotePlace[], listWidth: number) {
  const { clientWidth: width, clientHeight: height } = map.getContainer()
  const most = mostVoters(places)
  return placeLabels(
    places.map((place) => {
      const { x, y } = map.project([place.longitude, place.latitude])
      const favorite = namesOf(favoritesOf(place.tally))
      return {
        id: place.id,
        x,
        y,
        radius: circleWidth(place.tally.count, most, 'wide') / 2,
        label: {
          width:
            Math.max(place.name.length, favorite.length) * label.character + label.paddingX * 2,
          height: label.line * 2 + label.paddingY * 2,
        },
      }
    }),
    { width, height },
    label.gap,
    [
      [width - zoomButtons.width, 0, width, zoomButtons.height],
      [0, 0, listWidth, height],
    ],
  )
}

/**
 * Where votes came from: a circle per place, sized by its voters. With a future picked, the
 * places it won are green. The parent groups the places for the zoom this reports, so circles
 * split as the map zooms in and join as it zooms out. The list (children) lies over the map's ocean on wide windows,
 * and under the map on the rest.
 */
export default function VotePlacesMap({
  places,
  scenario,
  bounds,
  selected,
  onSelect,
  onZoom,
  onSettle,
  onMove,
  children,
}: {
  places: VotePlace[]
  /** The future whose wins are green; null while a place is picked. */
  scenario: VoteKey | null
  /** The view: the map moves there when it changes. */
  bounds: MapBounds
  selected: string | null
  onSelect: (id: string | null) => void
  /** The zoom, in half levels, as it changes. */
  onZoom: (zoom: number) => void
  /** What the map shows each time it comes to rest. */
  onSettle: (view: MapView) => void
  /** The visitor moved the map themselves. */
  onMove: () => void
  children: ReactNode
}) {
  const theme = useTheme()
  const phone = useMediaQuery(theme.breakpoints.down('sm'))
  const listOver = useMediaQuery(theme.breakpoints.up(list.overFrom))

  const size: Size = phone ? 'phone' : 'wide'
  const listWidth = listOver ? list.inset * 2 + list.width : 0
  const most = mostVoters(places)
  const [map, setMap] = useState<MapboxMap | null>(null)
  const [sides, setSides] = useState<Record<string, LabelSide>>({})

  // Labels are placed against the view, so they are placed again whenever it settles. A phone's
  // map has no room for them: the list under it names every place.
  useEffect(() => {
    if (!map) return
    const settle = () => setSides(phone ? {} : labelSides(map, places, listWidth))
    settle()
    map.on('moveend', settle)
    map.on('resize', settle)
    return () => {
      map.off('moveend', settle)
      map.off('resize', settle)
    }
  }, [map, places, phone, listWidth])

  useEffect(() => {
    if (!map) return
    const zoomed = () => onZoom(zoomStep(map.getZoom()))
    const settle = () => {
      zoomed()
      onSettle(viewOf(map, listWidth))
    }
    // Only a visitor's own gesture carries the event that caused it.
    const moved = (event: object) => {
      if ('originalEvent' in event && event.originalEvent) onMove()
    }
    settle()
    map.on('zoom', zoomed)
    map.on('moveend', settle)
    map.on('resize', settle)
    map.on('dragstart', moved)
    map.on('zoomstart', moved)
    return () => {
      map.off('zoom', zoomed)
      map.off('moveend', settle)
      map.off('resize', settle)
      map.off('dragstart', moved)
      map.off('zoomstart', moved)
    }
  }, [map, listWidth, onZoom, onSettle, onMove])

  const listPanel = children && (
    <Box
      sx={{
        ...(listOver
          ? {
              position: 'absolute',
              left: list.inset,
              top: list.inset,
              width: list.width,
              maxHeight: `calc(100% - ${list.inset + list.logoClearance}px)`,
              overflowY: 'auto',
              scrollbarWidth: 'thin',
            }
          : {}),
        boxSizing: 'border-box',
        containerType: 'inline-size',
        p: jtSpacing.gap.sm,
        border: 1,
        borderColor: 'border.default',
        borderRadius: 2,
        bgcolor: 'translucent.900',
      }}
    >
      {children}
    </Box>
  )

  return (
    <Stack spacing={jtSpacing.gap.sm}>
      <Box
        role="group"
        aria-label="Map of where people voted from"
        sx={{
          position: 'relative',
          height: mapHeight,
          overflow: 'hidden',
          border: 1,
          borderColor: 'border.default',
          borderRadius: 2,
          bgcolor: 'base.900',
          '& .mapboxgl-marker:hover, & .mapboxgl-marker:focus-within': { zIndex: 1 },
        }}
      >
        <BaseMap
          mapStyleUrl={SALINITY_MAP_STYLE}
          initialViewState={{
            bounds,
            fitBoundsOptions: {
              padding: { top: 16, right: 16, bottom: 16, left: Math.max(listWidth, 16) },
            },
          }}
          cooperativeGestures
          dragRotate={false}
          onMapReady={(ready) => {
            hidePlaceNames(ready)
            setMap(ready)
          }}
        >
          <Camera bounds={bounds} leftClearance={listWidth} />
          <NavigationControl position="top-right" showCompass={false} />
          <Source
            id="vote-legal-delta"
            type="geojson"
            data={assetUrl(
              '/data/geospatial-assets/scenarios/new-green-watershed/legal-delta-boundary.geojson',
            )}
          >
            <Layer
              id="vote-legal-delta-line"
              type="line"
              paint={{ 'line-color': theme.palette.brand.primaryBlue, 'line-width': 1.5 }}
            />
          </Source>
          {/* Places come largest first, so a small circle is drawn over a big neighbor. */}
          {places.map((place) => {
            const on = place.id === selected
            const favorites = favoritesOf(place.tally)
            const won = scenario !== null && favorites.includes(scenario)
            const side = sides[place.id]
            // A crowded circle has no label until it is pointed at.
            const hidden = !side && !phone
            const width = circleWidth(place.tally.count, most, size)
            const voters = place.tally.count.toLocaleString()
            return (
              <Marker key={place.id} longitude={place.longitude} latitude={place.latitude}>
                <Box
                  sx={{
                    position: 'relative',
                    '&:hover .place-label, &:focus-within .place-label': { display: 'block' },
                  }}
                >
                  <ButtonBase
                    aria-label={`${place.name}, ${peopleLabel(place.tally.count)}, most water to ${namesOf(favorites)}`}
                    aria-pressed={on}
                    onClick={() => onSelect(on ? null : place.id)}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: `${circle[size].gap}px`,
                      width,
                      height: width,
                      border: vote.glassWidth,
                      borderStyle: 'solid',
                      borderColor: on ? 'common.white' : won ? 'base.800' : 'salinity.teal',
                      borderRadius: '50%',
                      bgcolor: on ? 'common.white' : won ? 'primary.main' : 'base.800',
                      color: on || won ? 'common.black' : 'common.white',
                      '&:hover': { borderColor: 'common.white' },
                      '&.Mui-focusVisible': focusRing,
                    }}
                  >
                    <Icon name="person" size={circle[size].icon} />
                    <Typography variant="mapCount" component="span">
                      {voters}
                    </Typography>
                  </ButtonBase>
                  {(side || hidden) && (
                    <Box
                      aria-hidden
                      className="place-label"
                      sx={{
                        display: hidden ? 'none' : 'block',
                        position: 'absolute',
                        whiteSpace: 'nowrap',
                        pointerEvents: 'none',
                        px: `${label.paddingX}px`,
                        py: `${label.paddingY}px`,
                        borderRadius: 1,
                        bgcolor: 'translucent.800',
                        ...LABEL_SX[side ?? 'right'],
                      }}
                    >
                      <Typography
                        variant="mapLabelStrong"
                        component="span"
                        sx={{ display: 'block', color: 'common.white' }}
                      >
                        {place.name}
                      </Typography>
                      <Typography variant="captionSmall" component="span" sx={{ display: 'block' }}>
                        {namesOf(favorites)}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Marker>
            )
          })}
        </BaseMap>
        {listOver && listPanel}
      </Box>
      {!listOver && listPanel}
    </Stack>
  )
}
