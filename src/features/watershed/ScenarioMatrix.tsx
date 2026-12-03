// The nine scenarios by restoration level: each scenario's acres in forests, meadows and
// floodplains stacked into one bar, all nine on one scale so their totals compare.
import ForestRoundedIcon from '@mui/icons-material/ForestRounded'
import GrassRoundedIcon from '@mui/icons-material/GrassRounded'
import { Box, Typography } from '@mui/material'
import { visuallyHidden } from '@mui/utils'
import * as d3 from 'd3'
import { jtSpacing, palette } from '@/theme'
import { FloodplainTileIcon } from '@/ui'
import { stackPieces, useElementWidth } from './chartUtils'
import { treatmentShares } from './outcomes'
import {
  HABITAT_META,
  LANDSCAPES,
  RESTORABLE_ACRES,
  LEVEL_LABELS,
  PRIORITIES,
  RESTORATION_LEVELS,
  formatCompact,
  landscapeOf,
} from './habitats'
import type { Landscape, PriorityLandscape, RestorationLevel } from './types'

interface ScenarioSegment {
  acres: number
  /** Share of the landscape's restorable area today, in percent. */
  percent: number
}

function segmentsFor(level: RestorationLevel, priority: PriorityLandscape) {
  const shares = treatmentShares[level][priority]
  return Object.fromEntries(
    LANDSCAPES.map((landscape): [Landscape, ScenarioSegment] => [
      landscape,
      {
        acres: shares[landscape] * RESTORABLE_ACRES[landscape],
        percent: shares[landscape] * 100,
      },
    ]),
  ) as Record<Landscape, ScenarioSegment>
}

function shareSpan(level: RestorationLevel, landscape: Landscape) {
  const values = PRIORITIES.map((priority) =>
    Math.round(treatmentShares[level][priority][landscape] * 100),
  )
  const low = Math.min(...values)
  const high = Math.max(...values)
  return low === high ? `${low}%` : `${low}–${high}%`
}

/** One scale for all nine scenarios, so bar lengths compare across restoration levels. */
const scenarioTotals = RESTORATION_LEVELS.flatMap((level) =>
  PRIORITIES.map((priority) => totalAcres(segmentsFor(level, priority))),
)
const acresScale = d3
  .scaleLinear()
  .domain([0, Math.max(...scenarioTotals)])
  .nice(4)
const acresTicks = acresScale.ticks(4)
const acresMax = acresScale.domain()[1]
/** Room right of the longest bar for its total, in pixels. */
const TOTAL_ROOM = 88
const along = (acres: number) => `calc((100% - ${TOTAL_ROOM}px) * ${acres / acresMax})`
/** Height of a scenario's bar, and how far its gridlines reach past it. */
const BAR_HEIGHT = 32
const GRID_OVERHANG = 6
/** Shortest drawn segment, so small meadow and floodplain acres stay visible. */
const MIN_SEGMENT = 4
/** The page-colored gap between segments. */
const SEGMENT_GAP = 2

function totalAcres(segments: Record<Landscape, ScenarioSegment>) {
  return LANDSCAPES.reduce((sum, landscape) => sum + segments[landscape].acres, 0)
}

export function HabitatIcon({ landscape }: { landscape: Landscape }) {
  const color = HABITAT_META[landscape].baseColor
  if (landscape === 'floodplains') return <FloodplainTileIcon size={18} sx={{ color }} />
  const Icon = landscape === 'forests' ? ForestRoundedIcon : GrassRoundedIcon
  return <Icon sx={{ width: 18, height: 18, color }} />
}

/** Acre ticks above a level's bars, on the shared scale. */
function AcresAxis() {
  return (
    <Box aria-hidden sx={{ position: 'relative', height: 24, mb: jtSpacing.gap.xs }}>
      {acresTicks.map((tick) => (
        <Typography
          key={tick}
          variant="captionSmall"
          sx={{
            position: 'absolute',
            left: along(tick),
            transform: tick ? 'translateX(-50%)' : 'none',
            whiteSpace: 'nowrap',
            color: 'base.200',
          }}
        >
          {formatCompact(tick)}
          {/* The unit trails the last tick, so the number stays centred on its gridline */}
          {tick === acresMax && (
            <Box component="span" sx={{ position: 'absolute', left: '100%', pl: 0.5 }}>
              acres
            </Box>
          )}
        </Typography>
      ))}
    </Box>
  )
}

/** One scenario: its acres in each landscape stacked into one bar, the total at its end. */
function ScenarioBar({
  level,
  priority,
}: {
  level: RestorationLevel
  priority: PriorityLandscape
}) {
  const meta = HABITAT_META[landscapeOf(priority)]
  const segments = segmentsFor(level, priority)
  const total = totalAcres(segments)
  const [setBarBox, width] = useElementWidth()
  const plotWidth = Math.max(0, width - TOTAL_ROOM)
  const pieces = stackPieces(
    LANDSCAPES.map((landscape) => segments[landscape].acres),
    acresMax,
    plotWidth,
    MIN_SEGMENT + SEGMENT_GAP,
  )
  const description = `${LEVEL_LABELS[level]} restoration prioritizing ${meta.label.toLowerCase()}: ${LANDSCAPES.map(
    (landscape) =>
      `${HABITAT_META[landscape].label.toLowerCase()} ${formatCompact(segments[landscape].acres)} acres`,
  ).join(', ')}; ${formatCompact(total)} acres in all`

  return (
    <Box component="li" sx={{ minWidth: 0 }}>
      <Typography variant="eyebrow" component="h4" sx={{ color: meta.baseColor }}>
        Prioritize {meta.label}
      </Typography>
      <Box component="span" sx={visuallyHidden}>
        {description}
      </Box>

      {/* The bar on the shared scale, gridlines behind it */}
      <Box
        ref={setBarBox}
        aria-hidden
        sx={{ position: 'relative', height: BAR_HEIGHT, mt: jtSpacing.gap.sm }}
      >
        {width > 0 && (
          <svg
            width={plotWidth}
            height={BAR_HEIGHT}
            style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}
          >
            {acresTicks.map((tick) => {
              const x = Math.round((tick / acresMax) * plotWidth) + 0.5
              return (
                <line
                  key={tick}
                  x1={x}
                  x2={x}
                  y1={-GRID_OVERHANG}
                  y2={BAR_HEIGHT + GRID_OVERHANG}
                  stroke={palette.border.subtle}
                />
              )
            })}
            {pieces.map((piece, index) => (
              <rect
                key={LANDSCAPES[index]}
                x={piece.x + (index ? SEGMENT_GAP / 2 : 0)}
                y={0}
                width={Math.max(
                  0,
                  piece.width -
                    (index ? SEGMENT_GAP / 2 : 0) -
                    (index < pieces.length - 1 ? SEGMENT_GAP / 2 : 0),
                )}
                height={BAR_HEIGHT}
                fill={HABITAT_META[LANDSCAPES[index]].baseColor}
              />
            ))}
          </svg>
        )}
        <Typography
          variant="chartValueLarge"
          sx={{
            position: 'absolute',
            top: '50%',
            left: along(total),
            ml: 1.5,
            transform: 'translateY(-50%)',
            whiteSpace: 'nowrap',
            color: 'common.white',
          }}
        >
          {formatCompact(total)}
        </Typography>
      </Box>

      {/* Acres in each landscape */}
      <Box
        aria-hidden
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          columnGap: jtSpacing.gap.lg,
          rowGap: jtSpacing.gap.xs,
          mt: jtSpacing.gap.sm,
        }}
      >
        {LANDSCAPES.map((landscape) => (
          <Typography
            key={landscape}
            // The prioritized landscape in bold
            variant={landscape === landscapeOf(priority) ? 'tableValueStrong' : 'body2'}
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              color: HABITAT_META[landscape].baseColor,
            }}
          >
            <HabitatIcon landscape={landscape} />
            {HABITAT_META[landscape].label} {formatCompact(segments[landscape].acres)}
          </Typography>
        ))}
      </Box>
    </Box>
  )
}

export default function ScenarioMatrix() {
  return (
    <Box>
      {RESTORATION_LEVELS.map((level, levelIndex) => (
        <Box
          key={level}
          component="section"
          aria-labelledby={`scenario-level-${level}`}
          sx={{ py: jtSpacing.gap.lg, borderTop: 1, borderColor: 'border.subtle' }}
        >
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: jtSpacing.gap.sm }}>
            <Typography variant="numberBadge" component="span" sx={{ color: 'primary.main' }}>
              {String(levelIndex + 1).padStart(2, '0')}
            </Typography>
            <Typography variant="h4" component="h3" id={`scenario-level-${level}`}>
              {LEVEL_LABELS[level]} restoration
            </Typography>
          </Box>
          <Typography
            variant="body2"
            sx={{ color: 'base.200', mt: jtSpacing.gap.xs, mb: jtSpacing.gap.lg }}
          >
            Treats {shareSpan(level, 'forests')} of forest, {shareSpan(level, 'meadows')} of meadow
            and {shareSpan(level, 'floodplains')} of floodplain acres, depending on which landscape
            comes first.
          </Typography>

          <AcresAxis />
          <Box
            component="ul"
            sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: jtSpacing.gap.lg }}
          >
            {PRIORITIES.map((priority) => (
              <ScenarioBar key={priority} level={level} priority={priority} />
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  )
}
