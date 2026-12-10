import { Box, Typography } from '@mui/material'
import { jtSpacing } from '@/theme'
import { ActionButton } from '@/ui'
import { fullBleedBand } from '@/ui/surfaceStyles'
import SaltierFresherTitle from '../shared/SaltierFresherTitle'
import { textMaxWidth } from '../shared/sectionStyles'

/** The method page's close: back to the results these models produce. */
export default function SeeResultsSection() {
  return (
    <Box
      component="section"
      id="see-results"
      aria-labelledby="see-results-title"
      sx={[
        {
          gridColumn: { xl: 2 },
          gridRow: { xl: 2 },
          minWidth: 0,
          scrollMarginTop: 110,
          py: { xs: jtSpacing.section.sm, md: jtSpacing.section.md },
        },
        (theme) => fullBleedBand(theme.palette.base[900]),
      ]}
    >
      <Typography id="see-results-title" variant="h2">
        <SaltierFresherTitle />
      </Typography>
      <Typography
        variant="body1"
        sx={{ mt: jtSpacing.gap.md, color: 'base.100', maxWidth: textMaxWidth }}
      >
        Each run is read against its baseline to show which places get saltier or fresher, and in
        which seasons and water years.
      </Typography>
      <ActionButton
        label="See the results"
        href="/scenarios/modeling"
        sx={{ mt: jtSpacing.component.lg }}
      />
    </Box>
  )
}
