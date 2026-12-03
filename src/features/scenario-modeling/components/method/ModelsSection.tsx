import { Box, Typography } from '@mui/material'
import { jtSpacing } from '@/theme'
import ModelOverview from './ModelOverview'
import { SectionHeading } from './sectionParts'

const models = [
  {
    id: 'schism',
    name: 'SCHISM',
    runs: 'outflow variations',
    stationNote: 'SCHISM output is sampled at 405 stations, which are a different set from RMA’s.',
  },
  {
    id: 'rma',
    name: 'RMA Bay-Delta',
    runs: 'adaptation scenarios',
    stationNote:
      'RMA output is sampled at 386 stations spread across the Bay and the Delta. Its salinity boundary is at the Golden Gate, where ocean salinity enters the model.',
  },
] as const

/** For readers who want them: where each model samples, when it runs and what it reports. */
export default function ModelsSection() {
  return (
    <Box
      component="section"
      id="models"
      aria-labelledby="models-title"
      sx={{
        scrollMarginTop: 110,
        py: { xs: jtSpacing.section.sm, md: jtSpacing.section.md },
        borderTop: 1,
        borderColor: 'border.default',
      }}
    >
      <SectionHeading id="models-title" title="The models behind the runs">
        Two hydrodynamic models run these futures. SCHISM runs the outflow variations; the
        two-dimensional RMA Bay-Delta model runs the adaptation scenarios.
      </SectionHeading>
      {models.map((model) => (
        <Box
          key={model.id}
          sx={{
            mt: jtSpacing.component.lg,
            pt: jtSpacing.component.lg,
            borderTop: 1,
            borderColor: 'border.default',
          }}
        >
          <Typography variant="h3" component="h3">
            {model.name}{' '}
            <Box component="span" sx={{ color: 'base.200' }}>
              · {model.runs}
            </Box>
          </Typography>
          <ModelOverview model={model.id} stationNote={model.stationNote} />
        </Box>
      ))}
    </Box>
  )
}
