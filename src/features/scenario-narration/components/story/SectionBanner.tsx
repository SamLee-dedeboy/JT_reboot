import { Box, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import type { ReactNode } from 'react'
import { jtSpacing } from '@/theme'
import { assetUrl } from '@/utils/baseUrl'

/**
 * A chapter or subsection heading set over a photo that fades into the page at its top and
 * bottom, so the heading reads on any image and the photo has no hard edge.
 */
export default function SectionBanner({
  image,
  alt,
  headingLevel,
  chip,
  children,
}: {
  image: string
  alt: string
  /** The heading's level in the page outline; every banner heading looks the same. */
  headingLevel: 'h3' | 'h4'
  /** A short figure set above the heading, such as the size of an outflow change. */
  chip?: ReactNode
  children: ReactNode
}) {
  return (
    <Box
      sx={{
        position: 'relative',
        // A floor, not a fixed height: a long title on a phone grows the banner instead of
        // running off its top
        minHeight: { xs: 360, sm: 500, md: 600 },
        // On a phone the photo runs to the screen's edges, past the text's gutter
        mx: { xs: -jtSpacing.component.md, sm: 0 },
        display: 'flex',
        alignItems: 'flex-end',
        overflow: 'hidden',
        bgcolor: 'base.800',
      }}
    >
      <Box
        component="img"
        src={assetUrl(image)}
        alt={alt}
        loading="lazy"
        sx={{
          position: 'absolute',
          inset: 0,
          width: 1,
          height: 1,
          objectFit: 'cover',
          display: 'block',
        }}
      />
      <Box
        aria-hidden="true"
        sx={(theme) => {
          // Fade into the page at both ends: a short fade at the top, a longer one at the
          // bottom that also keeps the heading readable
          const page = theme.palette.base[800]
          const clear = alpha(page, 0)
          return {
            position: 'absolute',
            inset: 0,
            background: [
              `linear-gradient(to bottom, ${page} 0%, ${clear} 18%)`,
              `linear-gradient(to top, ${page} 0%, ${alpha(page, 0.75)} 16%, ${clear} 32%)`,
            ].join(', '),
          }
        }}
      />
      <Box
        sx={{
          position: 'relative',
          flex: 1,
          minWidth: 0,
          // On a phone the heading keeps to the text's gutter
          px: { xs: jtSpacing.component.md, sm: jtSpacing.component.lg },
          pt: jtSpacing.section.md,
          pb: jtSpacing.component.xl,
        }}
      >
        {chip && <Box sx={{ mb: jtSpacing.component.sm }}>{chip}</Box>}
        <Typography variant="h3" component={headingLevel} sx={{ color: 'common.white' }}>
          {children}
        </Typography>
      </Box>
    </Box>
  )
}
