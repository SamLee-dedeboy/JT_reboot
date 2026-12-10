import { Box, Typography } from '@mui/material'
import { Marker } from 'react-map-gl/mapbox'
import { map } from '@/theme'
import type { AreaLabel } from './config'

type Side = NonNullable<AreaLabel['side']>

/** Where the marker pins to its point: the chip's far side from the area. */
const markerAnchor: Record<Side, 'top' | 'bottom' | 'left' | 'right'> = {
  above: 'bottom',
  below: 'top',
  left: 'right',
  right: 'left',
}

/** Chip first, then the line and the dot that touches the area. */
const stackDirection: Record<Side, 'column' | 'column-reverse' | 'row' | 'row-reverse'> = {
  above: 'column',
  below: 'column-reverse',
  left: 'row',
  right: 'row-reverse',
}

/**
 * Names the story map's areas in white chips, in place of a key. They show with their layers,
 * and a label steps back while another area is shown.
 */
export default function AreaLabels({
  labels,
  visible,
  selectedHabitatType,
}: {
  labels: AreaLabel[]
  visible: boolean
  selectedHabitatType?: string | null
}) {
  return (
    <>
      {labels.map(
        ({ text, selectionKey, coordinates: [longitude, latitude], leader, side, color }) => {
          const placement: Side = side ?? 'above'
          const horizontal = placement === 'left' || placement === 'right'
          const dimmed =
            selectionKey != null &&
            selectedHabitatType != null &&
            selectedHabitatType !== selectionKey
          return (
            <Marker
              key={text}
              longitude={longitude}
              latitude={latitude}
              // A chip with a leader sits beside its area, the line running to it
              anchor={leader ? markerAnchor[placement] : 'center'}
              style={{ pointerEvents: 'none' }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  display: 'flex',
                  flexDirection: stackDirection[placement],
                  alignItems: 'center',
                  opacity: !visible ? 0 : dimmed ? 0.45 : 1,
                  transition: `opacity ${map.scenarios.layerFadeDurationMs}ms ease`,
                }}
              >
                <Typography
                  variant="mapLabelStrong"
                  component="span"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1,
                    py: 0.5,
                    color: 'base.900',
                    bgcolor: 'common.white',
                    borderRadius: 0.5,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {color && (
                    <Box
                      component="span"
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: color,
                        flex: 'none',
                      }}
                    />
                  )}
                  {text}
                </Typography>
                {leader != null && (
                  <>
                    <Box
                      sx={{
                        width: horizontal ? leader : 1.5,
                        height: horizontal ? 1.5 : leader,
                        bgcolor: 'common.white',
                      }}
                    />
                    <Box
                      sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'common.white' }}
                    />
                  </>
                )}
              </Box>
            </Marker>
          )
        },
      )}
    </>
  )
}
