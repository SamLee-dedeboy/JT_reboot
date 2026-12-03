import { Typography } from '@mui/material'
import type { ReactNode } from 'react'

/**
 * "Changes to landscape" / "Changes to water flow": the same green heading with a rule under it
 * that the ranking table sets over its scenario groups.
 */
export default function GroupHeading({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <Typography
      id={id}
      variant="chartTitle"
      component="p"
      sx={{
        color: 'primary.main',
        pb: 0.5,
        mb: 0.75,
        borderBottom: 1,
        borderColor: 'translucent.primaryGreen',
      }}
    >
      {children}
    </Typography>
  )
}
