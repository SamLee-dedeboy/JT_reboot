import { Box, Typography } from '@mui/material'
import { jtSpacing } from '@/theme'
import { fullBleedBand } from '@/ui/surfaceStyles'
import ModeledSalinity from './ModeledSalinity'
import { textMaxWidth } from '../shared/sectionStyles'

/** The page's main piece: pick a future, then see where it gets saltier or fresher. */
export default function ModeledSalinitySection() {
  return (
    <Box
      component="section"
      id="modeled-salinity"
      aria-labelledby="modeled-salinity-title"
      sx={[
        {
          minWidth: 0,
          scrollMarginTop: 110,
          py: { xs: jtSpacing.section.sm, md: jtSpacing.section.md },
        },
        (theme) => fullBleedBand(theme.palette.base[700]),
      ]}
    >
      <Typography id="modeled-salinity-title" variant="eyebrow" component="h2">
        Pick a future
      </Typography>
      <Typography
        variant="body1"
        sx={{
          mt: jtSpacing.gap.sm,
          mb: jtSpacing.component.lg,
          color: 'base.50',
          maxWidth: textMaxWidth,
        }}
      >
        Choose an outflow variation or adaptation scenario to see which places get saltier or
        fresher than its baseline, and in which seasons and water years.
      </Typography>
      <ModeledSalinity showHeading={false} headingId="modeled-salinity-title" />
    </Box>
  )
}
