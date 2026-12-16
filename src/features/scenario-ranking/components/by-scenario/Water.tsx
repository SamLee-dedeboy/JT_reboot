import { Box } from '@mui/material'
import { useReducedMotion } from 'framer-motion'
import { ranking } from '@/theme'

const { vote } = ranking

/** A body of water filling its glass from the bottom, with a ripple on its surface. */
export default function Water({
  fill,
  seconds,
  color = 'salinity.teal',
}: {
  fill: number
  seconds: number
  /** A palette path: green for the future with the most water. */
  color?: string
}) {
  const reduceMotion = useReducedMotion()
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        insetInline: 0,
        bottom: 0,
        height: `${fill * 100}%`,
        bgcolor: color,
        color,
        transition: reduceMotion ? 'none' : `height ${seconds}s ease-out`,
      }}
    >
      {fill > 0 && fill < 1 && (
        <Box
          component="svg"
          viewBox="0 0 200 10"
          preserveAspectRatio="none"
          sx={{
            position: 'absolute',
            left: 0,
            top: -vote.waveHeight + 1,
            width: '100%',
            height: vote.waveHeight,
            display: 'block',
          }}
        >
          <path d="M0 10 V5 Q25 0 50 5 T100 5 T150 5 T200 5 V10 Z" fill="currentColor" />
        </Box>
      )}
    </Box>
  )
}
