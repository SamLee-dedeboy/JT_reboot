// Ranges and points on one horizontal scale, laid out in HTML rather than SVG so every label
// uses the site's type at its normal size. Each row names its scenario in a column on the
// left; a group header row (the prioritized landscape) spans the whole width. A row can be
// put in focus, faded or hidden, and clicking a row can pick it.
import { Box, ButtonBase, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { visuallyHidden } from '@mui/utils'
import { jtSpacing } from '@/theme'
import { focusRing } from '@/ui/focusRing'

export interface RangePlotTick {
  /** Position along the scale, 0 = left edge, 1 = right edge. */
  at: number
  label: string
  color?: string
}

export interface RangePlotMark {
  /** Scale positions (0–1) of the two ends; equal for a single value. */
  from: number
  to: number
  /** Value at `from`, drawn outside the left end; omitted for a single point. */
  fromLabel?: string
  /** Value at `to`, drawn outside the right end. */
  toLabel: string
  color: string
  /** Full reading for assistive technology. */
  description: string
}

/** A row picked out from the rest, set back behind the one in focus, or left out. */
export type RangePlotFocus = 'focused' | 'faded' | 'hidden'

export type RangePlotRow =
  | { kind: 'group'; key: string; label: string; color: string; focus?: RangePlotFocus }
  | { kind: 'subgroup'; key: string; label: string; color: string; focus?: RangePlotFocus }
  | {
      kind: 'row'
      key: string
      label: string
      color: string
      mark?: RangePlotMark
      focus?: RangePlotFocus
      /** The color of the band behind the row while it is in focus. */
      focusColor?: string
      /** Makes the whole row a button, such as one that focuses its scenario. */
      onSelect?: () => void
    }

/** Room inside the plot at both ends for the value labels. */
const PAD = '4.25rem'
const position = (at: number) => `calc(${PAD} + (100% - 2 * ${PAD}) * ${at})`
const ROW_HEIGHT = 30
const FOCUSED_ROW_HEIGHT = 40
/** Height of the axis and zone label rows. */
const HEAD_HEIGHT = 30
/** The row-label column: room for the level names, set apart from the plot. */
const LABEL_COLUMN = '7.5rem'
const COLUMNS = `${LABEL_COLUMN} minmax(0, 1fr)`
/** Opacity of rows set back behind the one in focus. */
const FADED_OPACITY = 0.2
/** Opacity of headings over landscapes that are not in focus. */
const FADED_HEADING_OPACITY = 0.4

export default function RangePlot({
  rows: allRows,
  ticks,
  zeroAt,
  zoneLabels,
  ariaLabel,
}: {
  rows: RangePlotRow[]
  ticks: RangePlotTick[]
  /** Where zero falls when the scale spans both signs; drawn as a dashed rule. */
  zeroAt?: number
  /** Labels either side of zero, naming what each side of the scale measures. */
  zoneLabels?: { left: string; leftColor: string; right: string; rightColor: string }
  ariaLabel: string
}) {
  const rows = allRows.filter((row) => row.focus !== 'hidden')
  const headRows = zoneLabels ? 2 : 1
  const lastLine = headRows + rows.length + 1

  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Box
        role="group"
        aria-label={ariaLabel}
        sx={{
          display: 'grid',
          gridTemplateColumns: COLUMNS,
          columnGap: jtSpacing.gap.md,
          minWidth: 520,
        }}
      >
        {zoneLabels && (
          <Box
            aria-hidden
            sx={{ gridColumn: 2, gridRow: 1, position: 'relative', height: HEAD_HEIGHT }}
          >
            <Typography
              variant="captionSmall"
              sx={{
                position: 'absolute',
                right: `calc(100% - ${position(zeroAt ?? 0.5)} + 12px)`,
                top: 0,
                whiteSpace: 'nowrap',
                color: zoneLabels.leftColor,
              }}
            >
              ← {zoneLabels.left}
            </Typography>
            <Typography
              variant="captionSmall"
              sx={{
                position: 'absolute',
                left: `calc(${position(zeroAt ?? 0.5)} + 12px)`,
                top: 0,
                whiteSpace: 'nowrap',
                color: zoneLabels.rightColor,
              }}
            >
              {zoneLabels.right} →
            </Typography>
          </Box>
        )}

        {/* Tick labels */}
        <Box
          aria-hidden
          sx={{ gridColumn: 2, gridRow: headRows, position: 'relative', height: HEAD_HEIGHT }}
        >
          {ticks.map((tick) => (
            <Typography
              key={tick.label}
              variant="captionSmall"
              sx={{
                position: 'absolute',
                left: position(tick.at),
                top: 0,
                transform: 'translateX(-50%)',
                whiteSpace: 'nowrap',
                color: tick.color ?? 'base.200',
              }}
            >
              {tick.label}
            </Typography>
          ))}
        </Box>

        {/* Gridlines behind every row; group headers cover them with the page color */}
        <Box
          aria-hidden
          sx={{
            gridColumn: 2,
            gridRow: `${headRows + 1} / ${lastLine}`,
            position: 'relative',
            pointerEvents: 'none',
          }}
        >
          {ticks.map((tick) => (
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
                borderLeftStyle: 'dashed',
                borderColor: 'base.100',
              }}
            />
          )}
        </Box>

        {rows.map((row, index) => {
          const gridRow = headRows + 1 + index
          const headingOpacity = row.focus === 'faded' ? FADED_HEADING_OPACITY : 1

          if (row.kind === 'group') {
            return (
              <Box
                key={row.key}
                sx={{
                  gridColumn: '1 / -1',
                  gridRow,
                  position: 'relative',
                  zIndex: 1,
                  bgcolor: 'base.800',
                  pt: index ? jtSpacing.gap.lg : jtSpacing.gap.sm,
                  pb: jtSpacing.gap.xs,
                  borderTop: index ? 1 : 0,
                  borderColor: 'border.subtle',
                }}
              >
                <Typography
                  variant="eyebrow"
                  component="p"
                  sx={{ color: row.color, opacity: headingOpacity }}
                >
                  {row.label}
                </Typography>
              </Box>
            )
          }

          if (row.kind === 'subgroup') {
            return (
              <Typography
                key={row.key}
                variant="tableValueStrong"
                component="p"
                sx={{
                  // Spans the row so a long name never widens the level column
                  gridColumn: '1 / -1',
                  gridRow,
                  m: 0,
                  pt: jtSpacing.gap.sm,
                  color: row.color,
                  opacity: headingOpacity,
                }}
              >
                {row.label}
              </Typography>
            )
          }

          return <PlotRow key={row.key} row={row} gridRow={gridRow} />
        })}
      </Box>
    </Box>
  )
}

/** One scenario's row: its level name, then its range or point with the values beside it. */
function PlotRow({
  row,
  gridRow,
}: {
  row: Extract<RangePlotRow, { kind: 'row' }>
  gridRow: number
}) {
  const { mark } = row
  const focused = row.focus === 'focused'
  const faded = row.focus === 'faded'
  const start = mark ? Math.min(mark.from, mark.to) : 0
  const end = mark ? Math.max(mark.from, mark.to) : 0
  const isPoint = mark !== undefined && mark.fromLabel === undefined
  const dotSize = isPoint ? (focused ? 14 : 12) : focused ? 11 : 8
  const valueVariant = focused ? 'chartValueLarge' : 'chartValue'
  const band = focused && row.focusColor ? row.focusColor : undefined
  const valueSx = {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    whiteSpace: 'nowrap',
    color: mark?.color,
  } as const

  const content = [
    <Typography
      key="label"
      component="span"
      aria-hidden
      variant={focused ? 'tableValueStrong' : 'captionSmall'}
      sx={{
        alignSelf: 'center',
        pl: jtSpacing.gap.sm,
        color: row.color,
        whiteSpace: 'nowrap',
        textAlign: 'left',
      }}
    >
      {row.label}
    </Typography>,
    <Box
      key="plot"
      component="span"
      sx={{
        display: 'block',
        position: 'relative',
        height: focused ? FOCUSED_ROW_HEIGHT : ROW_HEIGHT,
      }}
    >
      <Box component="span" sx={visuallyHidden}>
        {mark ? mark.description : `${row.label}: no data`}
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
                bgcolor: mark.color,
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
                bgcolor: mark.color,
              }}
            />
          ))}
          {/* Values only where they can be read: not on rows set back behind the focus */}
          {!faded && mark.fromLabel !== undefined && (
            <Typography
              variant={valueVariant}
              component="span"
              sx={{ ...valueSx, right: `calc(100% - ${position(start)} + 10px)` }}
            >
              {mark.fromLabel}
            </Typography>
          )}
          {!faded && (
            <Typography
              variant={valueVariant}
              component="span"
              sx={{ ...valueSx, left: `calc(${position(end)} + ${isPoint ? 12 : 10}px)` }}
            >
              {mark.toLabel}
            </Typography>
          )}
        </Box>
      )}
    </Box>,
  ]

  const rowSx = {
    gridColumn: '1 / -1',
    gridRow,
    display: 'grid',
    gridTemplateColumns: COLUMNS,
    columnGap: jtSpacing.gap.md,
    width: '100%',
    position: 'relative',
    opacity: faded ? FADED_OPACITY : 1,
    borderRadius: 1,
    bgcolor: band ? alpha(band, 0.14) : 'transparent',
    boxShadow: band ? `inset 3px 0 0 ${band}` : 'none',
    transition: 'opacity 160ms ease, background-color 160ms ease',
  } as const

  if (!row.onSelect) return <Box sx={rowSx}>{content}</Box>

  return (
    <ButtonBase
      disableRipple
      onClick={row.onSelect}
      aria-pressed={focused}
      sx={{
        ...rowSx,
        justifyContent: 'stretch',
        '&:hover': {
          bgcolor: band ? alpha(band, 0.2) : 'action.hover',
          opacity: faded ? 0.6 : 1,
        },
        '&.Mui-focusVisible': { ...focusRing, opacity: 1 },
      }}
    >
      {content}
    </ButtonBase>
  )
}
