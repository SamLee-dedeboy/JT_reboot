import { Box, Typography } from '@mui/material'
import { ActionButton } from '@/ui'
import { continueCardSx } from './continueCardStyles'

/** Hand-off to the next step in the workflow: how the modeled futures are evaluated. */
export default function NextStepSection() {
  return (
    <Box
      component="section"
      id="next-step"
      aria-labelledby="next-step-title"
      sx={{ ...continueCardSx, bgcolor: 'base.900' }}
    >
      <Typography id="next-step-title" variant="h3" component="h2">
        How are scenarios evaluated?
      </Typography>
      <Typography variant="body1" sx={{ color: 'base.100' }}>
        Salinity results show where and when the water changes, not what those changes mean. The
        same shift can play out differently for water quality and regulation, ecology, environmental
        justice, eco-cultural values, recreation, and the economy, so each future still has to be
        evaluated from all six perspectives.
      </Typography>
      <ActionButton
        label="How scenarios are evaluated"
        href="/scenarios/evaluation"
        sx={{ alignSelf: 'flex-start', mt: 'auto' }}
      />
    </Box>
  )
}
