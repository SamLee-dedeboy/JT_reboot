// The nine scenarios by restoration level. Each scenario takes two lines: its name and acres,
// then one slim bar of its acres in forests, meadows and floodplains stacked end to end, all
// nine on one acre scale read from the axes above and below. Picking a landscape redraws the
// bars as that landscape's acres alone, rescaled to fit.
import ForestRoundedIcon from '@mui/icons-material/ForestRounded'
import GrassRoundedIcon from '@mui/icons-material/GrassRounded'
import MapOutlinedIcon from '@mui/icons-material/MapOutlined'
import { Box, Button, Typography } from '@mui/material'
import { visuallyHidden } from '@mui/utils'
import * as d3 from 'd3'
import { Fragment } from 'react'
import { jtSpacing } from '@/theme'
import { FloodplainTileIcon } from '@/ui'
import { stackPieces, useElementWidth } from './chartUtils'
import {
  HABITAT_META,
  LANDSCAPES,
  LEVEL_LABELS,
  PRIORITIES,
  RESTORABLE_ACRES,
  RESTORATION_LEVELS,
  formatCompact,
  landscapeOf,
  scenarioAcres,
} from './habitats'
import LandscapeChips from './LandscapeChips'
import type { Landscape, PriorityLandscape, RestorationLevel } from './types'

/** Height of a scenario's bar. */
const BAR_HEIGHT = 12
/** Shortest drawn segment, so small meadow and floodplain acres stay visible. */
const MIN_SEGMENT = 3
/** The page-colored gap between segments. */
const SEGMENT_GAP = 1
/** How far the gridlines reach above and below a bar. */
const GRID_OVERHANG = 4
/** Height of an axis's label row. */
const AXIS_HEIGHT = 28

const totalOf = (acres: Record<Landscape, number>) =>
  LANDSCAPES.reduce((sum, landscape) => sum + acres[landscape], 0)

/** The largest value the bars show: a scenario's total, or one landscape's acres. */
function largest(landscape: Landscape | null) {
  return Math.max(
    ...RESTORATION_LEVELS.flatMap((level) =>
      PRIORITIES.map((priority) => {
        const acres = scenarioAcres(level, priority)
        return landscape ? acres[landscape] : totalOf(acres)
      }),
    ),
  )
}

/** A share of a landscape's restorable acres: 0.4%, 4.5%, 12%. */
const formatShare = (share: number) => `${d3.format(share < 0.1 ? '.1~%' : '.2~%')(share)}`

export function HabitatIcon({ landscape, size = 18 }: { landscape: Landscape; size?: number }) {
  const color = HABITAT_META[landscape].baseColor
  if (landscape === 'floodplains') return <FloodplainTileIcon size={size} sx={{ color }} />
  const Icon = landscape === 'forests' ? ForestRoundedIcon : GrassRoundedIcon
  return <Icon sx={{ width: size, height: size, color }} />
}

/** The acre scale's tick labels, above or below the bars. */
function Axis({
  ticks,
  position,
}: {
  ticks: Array<{ at: number; label: string }>
  position: 'top' | 'bottom'
}) {
  return (
    <Box aria-hidden sx={{ position: 'relative', height: AXIS_HEIGHT }}>
      {ticks.map((tick, index) => (
        <Typography
          key={tick.label}
          variant="caption"
          component="span"
          sx={{
            position: 'absolute',
            [position === 'top' ? 'bottom' : 'top']: 4,
            left: `${tick.at * 100}%`,
            // The end labels sit inside the chart rather than overhanging it
            transform:
              index === 0
                ? 'none'
                : index === ticks.length - 1 && tick.at > 0.97
                  ? 'translateX(-100%)'
                  : 'translateX(-50%)',
            whiteSpace: 'nowrap',
            color: 'base.200',
          }}
        >
          {tick.label}
        </Typography>
      ))}
    </Box>
  )
}

/** One scenario: its name and acres on the first line, its bar on the second. */
function ScenarioBar({
  level,
  priority,
  picked,
  scaleMax,
  ticks,
  chartWidth,
}: {
  level: RestorationLevel
  priority: PriorityLandscape
  picked: Landscape | null
  scaleMax: number
  ticks: Array<{ at: number; label: string }>
  chartWidth: number
}) {
  const landscape = landscapeOf(priority)
  const meta = HABITAT_META[landscape]
  const acres = scenarioAcres(level, priority)
  const total = totalOf(acres)
  const shown = picked ? [picked] : LANDSCAPES
  const values = shown.map((item) => acres[item])
  const barWidth = (values.reduce((sum, value) => sum + value, 0) / scaleMax) * chartWidth
  const pieces = stackPieces(values, scaleMax, chartWidth, MIN_SEGMENT + SEGMENT_GAP)
  const name = `Prioritize ${meta.label.toLowerCase()}`

  return (
    <Box component="li" sx={{ py: jtSpacing.gap.xs }}>
      {/* Line one: the scenario and its acres */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          columnGap: jtSpacing.gap.md,
          mb: 0.75,
          whiteSpace: 'nowrap',
        }}
      >
        <Typography
          variant="tableValueStrong"
          component="span"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            flex: 'none',
            gap: 0.75,
            color: meta.baseColor,
          }}
        >
          <HabitatIcon landscape={landscape} size={18} />
          {name}
        </Typography>
        <Typography
          variant="body2"
          component="span"
          sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', color: 'base.100' }}
        >
          {picked ? (
            <>
              <Box component="span" sx={{ fontWeight: 700, color: HABITAT_META[picked].baseColor }}>
                {formatCompact(acres[picked])} acres
              </Box>
              {' · '}
              {formatShare(acres[picked] / RESTORABLE_ACRES[picked])}
              <Box component="span" sx={visuallyHidden}>
                {' '}
                of the restorable {HABITAT_META[picked].label.toLowerCase()}
              </Box>
            </>
          ) : (
            <>
              <Box component="span" sx={{ fontWeight: 700, color: 'common.white' }}>
                {formatCompact(total)} acres
              </Box>
              {/* The split by landscape, in smaller numbers colored like the bar's segments */}
              <Box component="span" sx={{ typography: 'caption', ml: 1.5 }}>
                {LANDSCAPES.map((item, index) => (
                  <Fragment key={item}>
                    {index > 0 && (
                      <Box component="span" aria-hidden sx={{ color: 'base.300' }}>
                        {' · '}
                      </Box>
                    )}
                    <Box component="span" sx={{ color: HABITAT_META[item].baseColor }}>
                      {formatCompact(acres[item])}
                      <Box component="span" sx={visuallyHidden}>
                        {' '}
                        {HABITAT_META[item].label.toLowerCase()}
                        {index < LANDSCAPES.length - 1 ? ',' : ''}
                      </Box>
                    </Box>
                  </Fragment>
                ))}
              </Box>
            </>
          )}
        </Typography>
      </Box>

      <Box aria-hidden sx={{ position: 'relative', height: BAR_HEIGHT }}>
        {/* The axis gridlines, drawn just past the bar's edges so the text rows stay clear */}
        {ticks.map((tick) => (
          <Box
            key={tick.label}
            sx={{
              position: 'absolute',
              top: -GRID_OVERHANG,
              bottom: -GRID_OVERHANG,
              left: `${tick.at * 100}%`,
              borderLeft: 1,
              borderColor: tick.at === 0 ? 'base.300' : 'border.subtle',
            }}
          />
        ))}
        {chartWidth > 0 && (
          <svg
            width={Math.max(barWidth, 1)}
            height={BAR_HEIGHT}
            style={{ position: 'relative', display: 'block' }}
          >
            {pieces.map((piece, index) => (
              <rect
                key={shown[index]}
                x={piece.x + (index ? SEGMENT_GAP / 2 : 0)}
                y={0}
                width={Math.max(
                  0,
                  piece.width -
                    (index ? SEGMENT_GAP / 2 : 0) -
                    (index < pieces.length - 1 ? SEGMENT_GAP / 2 : 0),
                )}
                height={BAR_HEIGHT}
                fill={HABITAT_META[shown[index]].baseColor}
              />
            ))}
          </svg>
        )}
      </Box>
    </Box>
  )
}

/**
 * The landscape chips, then the nine scenarios as slim bars grouped by restoration level,
 * between an acre axis above and below. The chips are shared with the habitat map.
 */
export default function ScenarioMatrix({
  landscape,
  onLandscapeChange,
  onShowMap,
}: {
  landscape: Landscape | null
  onLandscapeChange: (landscape: Landscape | null) => void
  /** Opens the habitat map, where it isn't beside the chart (below lg). */
  onShowMap?: () => void
}) {
  const [setChartBox, chartWidth] = useElementWidth()
  const x = d3
    .scaleLinear()
    .domain([0, largest(landscape)])
    .nice(4)
  const scaleMax = x.domain()[1]
  const ticks = x.ticks(chartWidth < 400 ? 3 : 5).map((tick) => ({
    at: tick / scaleMax,
    label: formatCompact(tick),
  }))
  const measure = landscape
    ? `${HABITAT_META[landscape].label} restored: acres · share of the restorable area`
    : 'Acres restored in all three landscapes'

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: jtSpacing.gap.sm,
        }}
      >
        <LandscapeChips value={landscape} onChange={onLandscapeChange} />
        {onShowMap && (
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<MapOutlinedIcon />}
            onClick={onShowMap}
            aria-haspopup="dialog"
          >
            See on the map
          </Button>
        )}
      </Box>
      <Typography
        variant="caption"
        component="p"
        aria-live="polite"
        sx={{ mt: jtSpacing.gap.md, color: 'base.200' }}
      >
        {measure}
      </Typography>
      <Box ref={setChartBox}>
        <Axis ticks={ticks} position="top" />
        {RESTORATION_LEVELS.map((level, index) => (
          <Box
            key={level}
            component="section"
            aria-labelledby={`scenario-level-${level}`}
            sx={{ position: 'relative', pt: index ? jtSpacing.gap.md : jtSpacing.gap.xs }}
          >
            <Typography
              variant="eyebrow"
              component="h3"
              id={`scenario-level-${level}`}
              sx={{ color: 'common.white', pb: 0.5 }}
            >
              {LEVEL_LABELS[level]} restoration
            </Typography>
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
              {PRIORITIES.map((priority) => (
                <ScenarioBar
                  key={priority}
                  level={level}
                  priority={priority}
                  picked={landscape}
                  scaleMax={scaleMax}
                  ticks={ticks}
                  chartWidth={chartWidth}
                />
              ))}
            </Box>
          </Box>
        ))}
        <Box sx={{ pt: jtSpacing.gap.xs }}>
          <Axis ticks={ticks} position="bottom" />
        </Box>
        <Box component="p" sx={visuallyHidden}>
          The bars share one scale from {ticks[0]?.label ?? 0} to {formatCompact(scaleMax)} acres.
        </Box>
      </Box>
    </Box>
  )
}
