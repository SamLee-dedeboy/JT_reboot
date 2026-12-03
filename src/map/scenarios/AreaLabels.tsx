import { Box, Typography } from '@mui/material'
import { Marker } from 'react-map-gl/mapbox'
import { map } from '@/theme'
import type { AreaLabel } from './config'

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
      {labels.map(({ text, selectionKey, coordinates: [longitude, latitude], leader }) => {
        const dimmed = selectedHabitatType != null && selectedHabitatType !== selectionKey
        return (
          <Marker
            key={text}
            longitude={longitude}
            latitude={latitude}
            // A chip with a leader sits above its area, the line running down to it
            anchor={leader ? 'bottom' : 'center'}
            style={{ pointerEvents: 'none' }}
          >
            <Box
              aria-hidden="true"
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                opacity: !visible ? 0 : dimmed ? 0.45 : 1,
                transition: `opacity ${map.scenarios.layerFadeDurationMs}ms ease`,
              }}
            >
              <Typography
                variant="mapLabelStrong"
                component="span"
                sx={{
                  display: 'block',
                  px: 1,
                  py: 0.5,
                  color: 'base.900',
                  bgcolor: 'common.white',
                  borderRadius: 0.5,
                  whiteSpace: 'nowrap',
                }}
              >
                {text}
              </Typography>
              {leader != null && (
                <>
                  <Box sx={{ width: 1.5, height: leader, bgcolor: 'common.white' }} />
                  <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'common.white' }} />
                </>
              )}
            </Box>
          </Marker>
        )
      })}
    </>
  )
}
