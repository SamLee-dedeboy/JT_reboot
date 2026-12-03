import { Box, Stack, Typography } from '@mui/material'
import { futuresByApproach, modelingApproaches } from '@/content/modeling'
import { jtSpacing } from '@/theme'
import GroupHeading from '../shared/GroupHeading'
import { SectionHeading } from './sectionParts'

/** The page's opening: the two ways a future is modeled, and which futures take each. */
export default function ApproachesSection() {
  return (
    <Box
      component="section"
      id="approaches"
      aria-labelledby="approaches-title"
      sx={{ scrollMarginTop: 110, py: { xs: jtSpacing.section.sm, md: jtSpacing.section.md } }}
    >
      <SectionHeading id="approaches-title" title="Two ways to model a future">
        We tested 2 outflow variations and 5 adaptation scenarios. Some change the Delta’s
        landscape, and the model is rebuilt to match. Others leave the landscape as it is and change
        the water flowing into or out of the Delta.
      </SectionHeading>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
          gap: jtSpacing.gap.lg,
        }}
      >
        {modelingApproaches.map((approach) => {
          const futures = futuresByApproach.find(({ id }) => id === approach.id)?.options ?? []
          return (
            <Stack
              key={approach.id}
              component="article"
              spacing={jtSpacing.gap.md}
              sx={{
                p: { xs: jtSpacing.component.md, md: jtSpacing.component.lg },
                border: 1,
                borderColor: 'border.default',
                borderRadius: 2,
                bgcolor: 'base.700',
              }}
            >
              <GroupHeading>{approach.changes}</GroupHeading>
              <Typography variant="h3" component="h3">
                {approach.title}
              </Typography>
              <Typography variant="body1" sx={{ color: 'base.50' }}>
                {approach.body}
              </Typography>
              <Typography variant="columnHead" component="p">
                {approach.count}
              </Typography>
              <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
                {futures.map((future) => (
                  <Typography
                    key={future.id}
                    variant="meta"
                    component="span"
                    sx={{
                      px: jtSpacing.gap.sm,
                      py: jtSpacing.gap.xs,
                      border: 1,
                      borderColor: 'border.strong',
                      borderRadius: 999,
                    }}
                  >
                    {future.label}
                  </Typography>
                ))}
              </Stack>
            </Stack>
          )
        })}
      </Box>
    </Box>
  )
}
