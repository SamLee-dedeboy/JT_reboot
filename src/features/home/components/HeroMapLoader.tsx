import { Box, Portal, Typography, useTheme } from '@mui/material'
import { keyframes } from '@mui/material/styles'
import { AnimatePresence, motion } from 'framer-motion'

const FADE_SECONDS = 0.6

/** One wavelength in the wave path; the waves slide by exactly this, so the loop is seamless. */
const WAVELENGTH = 120
const WAVE_WIDTH = WAVELENGTH * 4
const WAVE_HEIGHT = 40
const WINDOW_WIDTH = WAVELENGTH * 2

/** A run of gentle crests, `y` its resting line. */
function wavePath(y: number, amplitude: number) {
  const half = WAVELENGTH / 2
  let path = `M0 ${y} Q${half / 2} ${y - amplitude} ${half} ${y}`
  for (let x = half * 2; x <= WAVE_WIDTH; x += half) path += ` T${x} ${y}`
  return path
}

const FRONT_WAVE = wavePath(20, 14)
const BACK_WAVE = wavePath(22, 12)

const slideLeft = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-${WAVELENGTH}px); }
`
const slideRight = keyframes`
  from { transform: translateX(-${WAVELENGTH}px); }
  to { transform: translateX(0); }
`
const blink = keyframes`
  0%, 20% { opacity: 0.15; }
  40%, 100% { opacity: 1; }
`

/** Each dot of "Loading..." lights in turn. */
const dotSx = (delaySeconds: number) => ({
  animation: `${blink} 1.2s steps(1) ${delaySeconds}s infinite`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
})

const waveSx = (animation: string, extra = {}) => ({
  display: 'block',
  animation,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  ...extra,
})

/**
 * Covers the whole screen, navbar and hero title included, until the hero map's basemap
 * and first salinity frame have drawn, then fades away, so visitors never see blank tiles
 * or the salinity layers popping in. Two waves slide past each other over "Loading...".
 */
export default function HeroMapLoader({ visible = true }: { visible?: boolean }) {
  const theme = useTheme()
  const green = theme.palette.brand.primaryGreen

  // Portalled to <body>: inside the sticky hero it would sit in the hero's stacking
  // context, under the navbar.
  return (
    <Portal>
      <AnimatePresence>
        {visible && (
          <motion.div
            key="hero-map-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: FADE_SECONDS, ease: 'easeOut' }}
          >
            <Box
              role="status"
              aria-live="polite"
              sx={{
                position: 'fixed',
                inset: 0,
                // Above the navbar and its menus.
                zIndex: (theme) => theme.zIndex.tooltip + 1,
                bgcolor: 'base.800',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3.5,
              }}
            >
              <Box
                aria-hidden="true"
                sx={{ width: WINDOW_WIDTH, height: WAVE_HEIGHT, overflow: 'hidden' }}
              >
                <Box
                  component="svg"
                  width={WAVE_WIDTH}
                  height={WAVE_HEIGHT}
                  viewBox={`0 0 ${WAVE_WIDTH} ${WAVE_HEIGHT}`}
                  sx={waveSx(`${slideRight} 2.8s linear infinite`, { opacity: 0.3 })}
                >
                  <path
                    d={BACK_WAVE}
                    fill="none"
                    stroke={green}
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                </Box>
                <Box
                  component="svg"
                  width={WAVE_WIDTH}
                  height={WAVE_HEIGHT}
                  viewBox={`0 0 ${WAVE_WIDTH} ${WAVE_HEIGHT}`}
                  sx={waveSx(`${slideLeft} 1.6s linear infinite`, { mt: `-${WAVE_HEIGHT}px` })}
                >
                  <path
                    d={FRONT_WAVE}
                    fill="none"
                    stroke={green}
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                </Box>
              </Box>
              <Typography variant="loaderLabel" component="p" sx={{ m: 0 }}>
                Loading
                <Box component="span" sx={dotSx(0)}>
                  .
                </Box>
                <Box component="span" sx={dotSx(0.3)}>
                  .
                </Box>
                <Box component="span" sx={dotSx(0.6)}>
                  .
                </Box>
              </Typography>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Portal>
  )
}
