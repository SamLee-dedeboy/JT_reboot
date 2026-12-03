// Pieces every section of the method page uses: its headings and key phrases.
import { Box, Typography } from '@mui/material'
import { type ReactNode } from 'react'
import { jtSpacing } from '@/theme'
import { textMaxWidth } from '../shared/sectionStyles'

/** A key phrase picked out of running text, in bold primary blue. */
export function KeyPhrase({ children }: { children: ReactNode }) {
  return (
    <Box component="strong" sx={{ color: 'secondary.main' }}>
      {children}
    </Box>
  )
}

/** A section's title, with its lead paragraph under it. */
export function SectionHeading({
  id,
  title,
  children,
}: {
  id: string
  title: ReactNode
  children?: ReactNode
}) {
  return (
    <Box sx={{ mb: jtSpacing.component.lg }}>
      <Typography id={id} variant="h2">
        {title}
      </Typography>
      {children && (
        <Typography
          variant="body1"
          sx={{ mt: jtSpacing.gap.md, color: 'base.100', maxWidth: textMaxWidth }}
        >
          {children}
        </Typography>
      )}
    </Box>
  )
}

/** One labeled block within a section. */
export function GroupBlock({
  id,
  title,
  children,
}: {
  id?: string
  title: string
  children: ReactNode
}) {
  return (
    <Box id={id} sx={{ minWidth: 0, scrollMarginTop: 110 }}>
      <Typography variant="h4" component="h4" sx={{ mb: jtSpacing.gap.sm }}>
        {title}
      </Typography>
      {children}
    </Box>
  )
}
