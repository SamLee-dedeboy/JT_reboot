// The two cards that close the salinity page: the method, and the next step.
import { jtSpacing } from '@/theme'

export const continueCardSx = {
  display: 'flex',
  flexDirection: 'column',
  gap: jtSpacing.gap.md,
  minWidth: 0,
  scrollMarginTop: 110,
  p: { xs: jtSpacing.component.md, md: jtSpacing.component.lg },
  border: 1,
  borderColor: 'border.default',
  borderRadius: 2,
} as const
