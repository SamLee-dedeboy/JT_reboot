import { Box } from '@mui/material'
import { alpha } from '@mui/material/styles'
import type { ReactNode } from 'react'
import type { StoryPhoto } from '@/content/scenarios'
import { assetUrl } from '@/utils/baseUrl'

/**
 * A habitat's photo, edged in its map color. With no photo yet it shows a tint of that color
 * with the habitat's icon, so a set of rows keeps one rhythm while photos are still to come.
 */
export default function HighlightPhoto({
  photo,
  color,
  fallbackIcon,
  edge = 'top',
  height,
}: {
  photo?: StoryPhoto
  color?: string
  fallbackIcon?: ReactNode
  /** Where the color edge sits: a band on top, or a hairline below for a photo heading a card. */
  edge?: 'top' | 'bottom'
  /** A fixed height; without one the photo keeps a 4:3 shape. */
  height?: Record<string, number> | number
}) {
  const frame = {
    width: 1,
    display: 'block',
    boxSizing: 'border-box',
    ...(height == null ? { aspectRatio: '4 / 3' } : { height }),
    ...(edge === 'top' ? { borderTop: 4, borderRadius: 1 } : { borderBottom: 1 }),
    borderColor: color ?? 'border.subtle',
  } as const

  if (!photo) {
    return (
      <Box
        aria-hidden="true"
        sx={(theme) => ({
          ...frame,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color,
          bgcolor: color ? alpha(color, 0.12) : theme.palette.translucent[100],
          '& svg': { width: 56, height: 56 },
        })}
      >
        {fallbackIcon}
      </Box>
    )
  }

  return (
    <Box
      component="img"
      src={assetUrl(photo.image)}
      alt={photo.alt}
      title={photo.credit ? `Photo: ${photo.credit}` : undefined}
      loading="lazy"
      sx={{ ...frame, objectFit: 'cover', bgcolor: 'base.700' }}
    />
  )
}
