// The habitat map below lg, where there is no room for it beside the text: a full-screen
// dialog opened from the acreage chart, with the same landscape chips, so a landscape picked
// here is the one the chart shows when the dialog closes.
import CloseIcon from '@mui/icons-material/Close'
import { Box, Dialog, IconButton, Stack, Typography } from '@mui/material'
import { jtSpacing } from '@/theme'
import LandscapeChips from './LandscapeChips'
import type { Landscape } from './types'
import WatershedMap from './WatershedMap'

export default function WatershedMapDialog({
  open,
  onClose,
  landscape,
  onLandscapeChange,
}: {
  open: boolean
  onClose: () => void
  landscape: Landscape | null
  onLandscapeChange: (landscape: Landscape | null) => void
}) {
  return (
    <Dialog
      fullScreen
      open={open}
      onClose={onClose}
      aria-labelledby="watershed-map-title"
      slotProps={{ paper: { sx: { bgcolor: 'base.800', color: 'common.white' } } }}
    >
      <Stack sx={{ height: 1 }}>
        <Stack
          spacing={jtSpacing.gap.md}
          sx={{
            p: jtSpacing.component.md,
            borderBottom: 1,
            borderColor: 'border.subtle',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: jtSpacing.gap.md }}>
            <Typography id="watershed-map-title" variant="h4" component="h2" sx={{ flex: 1 }}>
              Upstream habitats
            </Typography>
            <IconButton onClick={onClose} aria-label="Close the map" sx={{ color: 'common.white' }}>
              <CloseIcon />
            </IconButton>
          </Box>
          <LandscapeChips value={landscape} onChange={onLandscapeChange} />
        </Stack>
        <Box sx={{ flex: 1, minHeight: 0 }}>
          <WatershedMap highlighted={landscape} fill />
        </Box>
      </Stack>
    </Dialog>
  )
}
