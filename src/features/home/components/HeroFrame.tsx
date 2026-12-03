import type { ReactNode } from 'react'
import { Box } from '@mui/material'
import { navigation } from '@/theme'

/**
 * The hero's sticky box under the navbar. HeroMap fills it, and HomePage's Suspense
 * fallback uses the same box, so nothing jumps when the map's code arrives.
 */
export default function HeroFrame({ children }: { children?: ReactNode }) {
  return (
    <Box
      component="section"
      id="top"
      sx={{
        position: 'sticky',
        top: navigation.barHeight,
        width: '100%',
        height: navigation.belowBar('100svh'),
        minHeight: { xs: 520, md: 600 },
        overflow: 'hidden',
        zIndex: 10,
        bgcolor: 'brand.base',
      }}
    >
      {children}
    </Box>
  )
}
