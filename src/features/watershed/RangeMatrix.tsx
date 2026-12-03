// One outcome for the nine scenarios as a matrix: a panel per prioritized landscape, a row per
// restoration level, each scenario's low-to-high range drawn as a dumbbell with its values at
// both ends. Every panel uses the same scale, labelled above it. With room the three panels sit
// side by side and share the level names on the left; narrower, they stack, each with its own.
// A cell can be put in focus, faded or hidden, and clicking a cell can pick its scenario.
import { Box, ButtonBase, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { visuallyHidden } from '@mui/utils'
import type { ReactNode } from 'react'
import { jtSpacing } from '@/theme'
import { focusRing } from '@/ui/focusRing'
import { useElementWidth } from './chartUtils'

/** A cell picked out from the rest, set back behind the one in focus, or left out. */
export type MatrixFocus = 'focused' | 'faded' | 'hidden'

export interface MatrixTick {
  /** Position along the scale, 0 = left edge, 1 = right edge. */
  at: number
  label: string
  color?: string
}

export interface MatrixMark {
  /** Scale positions (0–1) of the two ends; equal for a single value. */
  from: number
  to: number
  /** Value at `from`; omitted for a single value. */
  fromLabel?: string
  /** Value at `to`, or the single value. */
  toLabel: string
  /** Full reading for assistive technology. */
  description: string
}

export interface MatrixPanel {
  key: string
  label: string
  icon: ReactNode
  color: string
  focus?: MatrixFocus
}

export interface MatrixLevel {
  key: string
  label: string
}

export interface MatrixCell {
  mark?: MatrixMark
  focus?: MatrixFocus
  onSelect?: () => void
}

/** Room inside each panel at both ends for the value labels. */
const PAD = '3.75rem'
const position = (at: number) => `calc(${PAD} + (100% - 2 * ${PAD}) * ${at})`
const LABEL_COLUMN = '12.5rem'
/** Every row has the focused row's room, so picking a scenario never moves the chart. */
const ROW = 48
const AXIS_HEIGHT = 30
/** Width from which the three panels sit side by side. */
const ACROSS_FROM = 760
const FADED_OPACITY = 0.2
const FADED_HEADING_OPACITY = 0.4

export default function RangeMatrix({
  panels,
  levels,
  cell,
  ticks,
  zeroAt,
  ariaLabel,
}: {
  panels: MatrixPanel[]
  levels: MatrixLevel[]
  /** The scenario at one panel and level. */
  cell: (panel: string, level: string) => MatrixCell
  ticks: MatrixTick[]
  /** Where zero falls on the scale, when it is on it; its rule and label stand out. */
  zeroAt?: number
  ariaLabel: string
}) {
  const [setBox, width] = useElementWidth()
  const across = width >= ACROSS_FROM
  const bands = across ? [panels] : panels.map((panel) => [panel])

  return (
    <Box ref={setBox} role="group" aria-label={ariaLabel}>
      {bands.map((band, bandIndex) => {
        // A level drops out where every one of its cells in this band is hidden
        const shownLevels = levels.filter((level) =>
          band.some((panel) => cell(panel.key, level.key).focus !== 'hidden'),
        )
        const firstLevelRow = 3
        const lastLine = firstLevelRow + shownLevels.length

        return (
          <Box
            key={band.map((panel) => panel.key).join('-')}
            sx={{
              display: 'grid',
              gridTemplateColumns: `${LABEL_COLUMN} repeat(${band.length}, minmax(0, 1fr))`,
              columnGap: jtSpacing.gap.lg,
              mt: bandIndex ? jtSpacing.gap.lg : 0,
            }}
          >
            {band.map((panel, panelIndex) => {
              const column = panelIndex + 2
              const headingOpacity =
                panel.focus === 'faded' || panel.focus === 'hidden' ? FADED_HEADING_OPACITY : 1
              return [
                <Typography
                  key={`${panel.key}-head`}
                  variant="tableValueStrong"
                  component="p"
                  sx={{
                    gridColumn: column,
                    gridRow: 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                    pb: jtSpacing.gap.xs,
                    borderBottom: 2,
                    borderColor: panel.color,
                    color: panel.color,
                    opacity: headingOpacity,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {panel.icon}
                  {panel.label}
                </Typography>,
                <Box
                  key={`${panel.key}-axis`}
                  aria-hidden
                  sx={{ gridColumn: column, gridRow: 2, position: 'relative', height: AXIS_HEIGHT }}
                >
                  {ticks.map((tick) => (
                    <Typography
                      key={tick.label}
                      variant="caption"
                      component="span"
                      sx={{
                        position: 'absolute',
                        left: position(tick.at),
                        bottom: 4,
                        transform: 'translateX(-50%)',
                        whiteSpace: 'nowrap',
                        color: tick.at === zeroAt ? 'base.100' : (tick.color ?? 'base.200'),
                        fontWeight: tick.at === zeroAt ? 700 : undefined,
                      }}
                    >
                      {tick.label}
                    </Typography>
                  ))}
                </Box>,
                <Box
                  key={`${panel.key}-grid`}
                  aria-hidden
                  sx={{
                    gridColumn: column,
                    gridRow: `${firstLevelRow} / ${lastLine}`,
                    position: 'relative',
                    pointerEvents: 'none',
                  }}
                >
                  {ticks
                    .filter((tick) => tick.at !== zeroAt)
                    .map((tick) => (
                      <Box
                        key={tick.label}
                        sx={{
                          position: 'absolute',
                          top: 0,
                          bottom: 0,
                          left: position(tick.at),
                          borderLeft: 1,
                          borderColor: 'border.subtle',
                        }}
                      />
                    ))}
                  {zeroAt !== undefined && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: position(zeroAt),
                        borderLeft: 1,
                        borderColor: 'base.300',
                      }}
                    />
                  )}
                </Box>,
              ]
            })}

            {shownLevels.map((level, levelIndex) => {
              const gridRow = firstLevelRow + levelIndex
              const focused = band.some((panel) => cell(panel.key, level.key).focus === 'focused')
              return [
                <Typography
                  key={`${level.key}-label`}
                  variant={focused ? 'tableValueStrong' : 'body2'}
                  component="p"
                  sx={{
                    gridColumn: 1,
                    gridRow,
                    alignSelf: 'center',
                    color: 'base.50',
                  }}
                >
                  {level.label}
                </Typography>,
                ...band.map((panel, panelIndex) => (
                  <Cell
                    key={`${level.key}-${panel.key}`}
                    gridColumn={panelIndex + 2}
                    gridRow={gridRow}
                    color={panel.color}
                    {...cell(panel.key, level.key)}
                  />
                )),
              ]
            })}
          </Box>
        )
      })}
    </Box>
  )
}

/** One scenario: its range as a dumbbell, or a single value as a dot, with the values beside it. */
function Cell({
  gridColumn,
  gridRow,
  color,
  mark,
  focus,
  onSelect,
}: MatrixCell & { gridColumn: number; gridRow: number; color: string }) {
  const focused = focus === 'focused'
  const faded = focus === 'faded'
  if (focus === 'hidden') return <Box sx={{ gridColumn, gridRow }} />

  const start = mark ? Math.min(mark.from, mark.to) : 0
  const end = mark ? Math.max(mark.from, mark.to) : 0
  const isPoint = mark !== undefined && mark.fromLabel === undefined
  const dotSize = isPoint ? (focused ? 14 : 12) : focused ? 12 : 9
  const valueSx = {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    whiteSpace: 'nowrap',
    color,
  } as const

  const content = (
    <Box component="span" sx={{ display: 'block', position: 'relative', height: ROW }}>
      <Box component="span" sx={visuallyHidden}>
        {mark ? mark.description : 'No data'}
      </Box>
      {mark && (
        <Box component="span" aria-hidden>
          {!isPoint && (
            <Box
              component="span"
              sx={{
                position: 'absolute',
                top: '50%',
                left: position(start),
                width: `calc((100% - 2 * ${PAD}) * ${end - start})`,
                height: focused ? 5 : 3,
                transform: 'translateY(-50%)',
                borderRadius: 999,
                bgcolor: color,
              }}
            />
          )}
          {(isPoint ? [start] : [start, end]).map((at, dot) => (
            <Box
              key={dot}
              component="span"
              sx={{
                position: 'absolute',
                top: '50%',
                left: position(at),
                width: dotSize,
                height: dotSize,
                transform: 'translate(-50%, -50%)',
                borderRadius: '50%',
                bgcolor: color,
              }}
            />
          ))}
          {!faded && mark.fromLabel !== undefined && (
            <Typography
              variant="chartValueLarge"
              component="span"
              sx={{ ...valueSx, right: `calc(100% - ${position(start)} + 10px)` }}
            >
              {mark.fromLabel}
            </Typography>
          )}
          {!faded && (
            <Typography
              variant="chartValueLarge"
              component="span"
              sx={{ ...valueSx, left: `calc(${position(end)} + ${isPoint ? 12 : 10}px)` }}
            >
              {mark.toLabel}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  )

  const cellSx = {
    gridColumn,
    gridRow,
    display: 'block',
    width: '100%',
    position: 'relative',
    opacity: faded ? FADED_OPACITY : 1,
    borderRadius: 1,
    bgcolor: focused ? alpha(color, 0.14) : 'transparent',
    transition: 'opacity 160ms ease, background-color 160ms ease',
  } as const

  if (!onSelect) return <Box sx={cellSx}>{content}</Box>

  return (
    <ButtonBase
      disableRipple
      onClick={onSelect}
      aria-pressed={focused}
      sx={{
        ...cellSx,
        '&:hover': {
          bgcolor: focused ? alpha(color, 0.2) : 'action.hover',
          opacity: faded ? 0.6 : 1,
        },
        '&.Mui-focusVisible': { ...focusRing, opacity: 1 },
      }}
    >
      {content}
    </ButtonBase>
  )
}
