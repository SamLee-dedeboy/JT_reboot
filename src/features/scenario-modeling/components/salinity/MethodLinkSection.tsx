import { Box, Typography } from '@mui/material'
import { futuresByApproach } from '@/content/modeling'
import { jtSpacing } from '@/theme'
import { ActionButton } from '@/ui'
import GroupHeading from '../shared/GroupHeading'
import { continueCardSx } from './continueCardStyles'

/** Where the results come from, with the way into the method page. */
export default function MethodLinkSection() {
  return (
    <Box
      component="section"
      id="how-modeled"
      aria-labelledby="how-modeled-title"
      sx={{ ...continueCardSx, bgcolor: 'base.700' }}
    >
      <Typography id="how-modeled-title" variant="h3" component="h2">
        How are scenarios modeled?
      </Typography>
      <Typography variant="body1" sx={{ color: 'base.100' }}>
        Each future is modeled one of two ways: by changing the Delta’s landscape or by changing the
        water that flows through it. Each run is compared with a baseline modeled the same way, so
        the difference reflects the one thing that future changes.
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
          gap: jtSpacing.gap.lg,
        }}
      >
        {futuresByApproach.map((group) => (
          <Box key={group.id} sx={{ minWidth: 0 }}>
            <GroupHeading>{group.title}</GroupHeading>
            <Typography variant="body2" sx={{ color: 'base.100' }}>
              {group.options.map(({ label }) => label).join(', ')}
            </Typography>
          </Box>
        ))}
      </Box>
      <ActionButton
        label="How scenarios are modeled"
        href="/scenarios/modeling/method"
        variant="outlined"
        sx={{ alignSelf: 'flex-start', mt: 'auto' }}
      />
    </Box>
  )
}
