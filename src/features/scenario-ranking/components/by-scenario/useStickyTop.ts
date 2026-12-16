import { useTheme } from '@mui/material/styles'
import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { jtSpacing, navigation } from '@/theme'

/**
 * Where a sticky panel stops: just under the navbar, or, when the panel is taller than the
 * window, high enough that its last control stays in view instead of hanging below the fold.
 */
export function useStickyTop(panel: RefObject<HTMLElement | null>) {
  const theme = useTheme()
  const [height, setHeight] = useState(0)

  useEffect(() => {
    if (!panel.current) return
    const observer = new ResizeObserver(([entry]) =>
      setHeight(entry.borderBoxSize[0]?.blockSize ?? entry.contentRect.height),
    )
    observer.observe(panel.current)
    return () => observer.disconnect()
  }, [panel])

  const gap = theme.spacing(jtSpacing.gap.lg)
  return `min(calc(${navigation.barHeight.md}px + ${gap}), calc(100vh - ${height}px - ${gap}))`
}
