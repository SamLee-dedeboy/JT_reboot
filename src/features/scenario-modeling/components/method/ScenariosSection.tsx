import { Box, Stack, Typography } from '@mui/material'
import {
  approachOf,
  baselineOf,
  futuresByApproach,
  modelingApproaches,
  type Future,
  type FutureId,
} from '@/content/modeling'
import { jtSpacing } from '@/theme'
import ChoiceCards from '../shared/ChoiceCards'
import { textMaxWidth } from '../shared/sectionStyles'
import { approachColor } from './approachStyles'
import ImplementationPanel from './ImplementationPanel'
import { SectionHeading } from './sectionParts'

const futures: Future[] = futuresByApproach.flatMap(({ options }) => options)

/** How the chosen future is built: an outflow variation in a sentence, an adaptation in full. */
function FutureDetail({ future }: { future: Future }) {
  if (future.group !== 'outflow') return <ImplementationPanel implementation={future} />
  return (
    <Box sx={{ mt: jtSpacing.component.lg }}>
      <Typography variant="h4" component="h4">
        {future.detailTitle}
      </Typography>
      <Typography
        variant="body1"
        sx={{ mt: jtSpacing.gap.sm, color: 'base.50', maxWidth: textMaxWidth }}
      >
        {future.lead}
      </Typography>
    </Box>
  )
}

/** The page's centerpiece: pick any future to see how it is modeled and what it is read against. */
export default function ScenariosSection({
  selectedId,
  onSelect,
}: {
  selectedId: FutureId
  onSelect: (id: FutureId) => void
}) {
  const selected = futures.find(({ id }) => id === selectedId) ?? futures[0]
  const approach = modelingApproaches.find(({ id }) => id === approachOf(selected))

  return (
    <Box
      component="section"
      id="scenarios"
      aria-labelledby="scenarios-title"
      sx={{
        scrollMarginTop: 110,
        py: { xs: jtSpacing.section.sm, md: jtSpacing.section.md },
        borderTop: 1,
        borderColor: 'border.default',
      }}
    >
      <SectionHeading id="scenarios-title" title="How each scenario is modeled" />
      <ChoiceCards
        groups={futuresByApproach.map((group) => ({ ...group, heading: 'group' as const }))}
        value={selected.id}
        onChange={(id) => onSelect(id as FutureId)}
      />
      <Box
        sx={{
          mt: jtSpacing.component.lg,
          p: { xs: jtSpacing.component.md, md: jtSpacing.component.lg },
          border: 1,
          borderColor: 'border.default',
          borderRadius: 2,
          bgcolor: 'base.700',
        }}
      >
        <Stack
          direction="row"
          useFlexGap
          spacing={jtSpacing.gap.sm}
          sx={{ flexWrap: 'wrap', alignItems: 'center' }}
        >
          {approach && (
            <Typography
              variant="columnHead"
              component="span"
              sx={{
                px: jtSpacing.gap.sm,
                py: jtSpacing.gap.xs,
                border: 1,
                borderColor: approachColor[approach.id],
                borderRadius: 999,
                color: approachColor[approach.id],
              }}
            >
              {approach.title}
            </Typography>
          )}
          <Typography variant="body2" sx={{ color: 'base.100' }}>
            Compared with{' '}
            <Box component="span" sx={{ color: 'common.white' }}>
              {baselineOf(selected)}
            </Box>
          </Typography>
        </Stack>
        <FutureDetail future={selected} />
      </Box>
    </Box>
  )
}
