// One outcome's low-to-high range for the nine scenarios: a group per prioritized landscape,
// a range per restoration level named beside it, values at both ends of each range.
import * as d3 from 'd3'
import { Box, Stack, Typography } from '@mui/material'
import { LOSS_COLOR, compactNumber } from './chartUtils'
import {
  HABITAT_META,
  LEVEL_LABELS,
  PRIORITIES,
  RESTORATION_LEVELS,
  landscapeOf,
  levelShade,
} from './habitats'
import RangePlot, { type RangePlotRow } from './RangePlot'
import { priorityGroupFocus, scenarioRowFocus, type ScenarioFocus } from './scenarioFocus'
import type { WatershedOutcome } from './types'

/** A chart title and its fully written unit. */
export function ChartTitle({ title, unit }: { title: string; unit: string }) {
  return (
    <Typography variant="chartTitle" component="p" sx={{ color: 'common.white' }}>
      {title.toUpperCase()}{' '}
      <Box component="span" sx={{ typography: 'chartUnit', color: 'base.200' }}>
        ({unit})
      </Box>
    </Typography>
  )
}

/** Each restoration level with its shade in all three landscapes. */
export function RestorationLevelLegend() {
  return (
    <Stack
      direction="row"
      useFlexGap
      sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 4, rowGap: 1 }}
    >
      <Typography variant="eyebrow" component="span" sx={{ color: 'base.200' }}>
        Restoration level
      </Typography>
      {RESTORATION_LEVELS.map((level) => (
        <Box key={level} sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
          <Stack direction="row" spacing={0.5} aria-hidden>
            {PRIORITIES.map((priority) => (
              <Box
                key={priority}
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  bgcolor: levelShade(priority, level),
                }}
              />
            ))}
          </Stack>
          <Typography variant="body1" component="span" sx={{ color: 'base.100' }}>
            {LEVEL_LABELS[level]}
          </Typography>
        </Box>
      ))}
    </Stack>
  )
}

export default function ChangeRangeChart({
  title,
  unit,
  records,
  focus,
}: {
  title: string
  unit: string
  records: WatershedOutcome[]
  /** The scenario followed through the charts, if any. */
  focus?: ScenarioFocus
}) {
  const values = records.flatMap((record) => [record.low, record.high])
  const x = d3
    .scaleLinear()
    .domain([Math.min(0, ...values), Math.max(0, ...values)])
    .nice(5)
    .range([0, 1])
  const [domainLow, domainHigh] = x.domain()
  const spansZero = domainLow < 0 && domainHigh > 0

  const rows: RangePlotRow[] = PRIORITIES.flatMap((priority) => {
    const meta = HABITAT_META[landscapeOf(priority)]
    return [
      {
        kind: 'group' as const,
        key: priority,
        label: `Prioritize ${meta.label}`,
        color: meta.baseColor,
        focus: priorityGroupFocus(focus, priority),
      },
      ...RESTORATION_LEVELS.map((level) => {
        const record = records.find((item) => item.priority === priority && item.level === level)
        const shade = levelShade(priority, level)
        const low = record ? Math.min(record.low, record.high) : 0
        const high = record ? Math.max(record.low, record.high) : 0
        return {
          kind: 'row' as const,
          key: `${priority}-${level}`,
          label: LEVEL_LABELS[level],
          color: shade,
          focus: scenarioRowFocus(focus, { priority, level }),
          focusColor: meta.baseColor,
          onSelect: focus && (() => focus.onPick({ priority, level })),
          mark: record && {
            from: x(low),
            to: x(high),
            fromLabel: compactNumber(low),
            toLabel: compactNumber(high),
            color: shade,
            description: `${LEVEL_LABELS[level]} restoration, prioritize ${meta.label.toLowerCase()}: ${compactNumber(low)} to ${compactNumber(high)} ${unit}`,
          },
        }
      }),
    ]
  })

  return (
    <Box component="figure" sx={{ m: 0 }}>
      <Box component="figcaption" sx={{ mb: 1 }}>
        <ChartTitle title={title} unit={unit} />
      </Box>
      <RangePlot
        rows={rows}
        ticks={x.ticks(5).map((tick) => ({
          at: x(tick),
          label: compactNumber(tick),
          color: tick < 0 ? LOSS_COLOR : undefined,
        }))}
        zeroAt={spansZero ? x(0) : undefined}
        ariaLabel={`${title} in ${unit}, low to high, for the nine scenarios`}
      />
    </Box>
  )
}
