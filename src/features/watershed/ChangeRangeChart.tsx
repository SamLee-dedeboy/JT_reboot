// One outcome's low-to-high range for the nine scenarios, as a matrix: a panel per prioritized
// landscape in its color, a row per restoration level, all on one scale.
import * as d3 from 'd3'
import { Box, Typography } from '@mui/material'
import { LOSS_COLOR, compactNumber } from './chartUtils'
import { HABITAT_META, LEVEL_LABELS, PRIORITIES, RESTORATION_LEVELS, landscapeOf } from './habitats'
import RangeMatrix, { type MatrixCell } from './RangeMatrix'
import { HabitatIcon } from './ScenarioMatrix'
import { priorityGroupFocus, scenarioRowFocus, type ScenarioFocus } from './scenarioFocus'
import type { PriorityLandscape, RestorationLevel, WatershedOutcome } from './types'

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
    .nice(4)
    .range([0, 1])
  const [domainLow, domainHigh] = x.domain()
  const showsZero = domainLow <= 0 && domainHigh >= 0
  // At most five labels per panel: a scale that comes out finer keeps every other tick,
  // zero among them, so labels like 20M 40M … 120M never run into each other
  const allTicks = x.ticks(4)
  const step = allTicks.length > 1 ? allTicks[1] - allTicks[0] : 1
  const scaleTicks =
    allTicks.length > 5 ? allTicks.filter((tick) => Math.round(tick / step) % 2 === 0) : allTicks

  const cell = (priority: string, level: string): MatrixCell => {
    const scenario = { priority: priority as PriorityLandscape, level: level as RestorationLevel }
    const label = HABITAT_META[landscapeOf(scenario.priority)].label.toLowerCase()
    const record = records.find((item) => item.priority === priority && item.level === level)
    const low = record ? Math.min(record.low, record.high) : 0
    const high = record ? Math.max(record.low, record.high) : 0
    const name = `${LEVEL_LABELS[scenario.level]} restoration, prioritize ${label}`
    return {
      focus: scenarioRowFocus(focus, scenario),
      onSelect: focus && (() => focus.onPick(scenario)),
      mark: record && {
        from: x(low),
        to: x(high),
        fromLabel: low === high ? undefined : compactNumber(low),
        toLabel: compactNumber(high),
        description:
          low === high
            ? `${name}: ${compactNumber(low)} ${unit}`
            : `${name}: ${compactNumber(low)} to ${compactNumber(high)} ${unit}`,
      },
    }
  }

  return (
    <Box component="figure" sx={{ m: 0 }}>
      <Box component="figcaption" sx={{ mb: 1.5 }}>
        <ChartTitle title={title} unit={unit} />
      </Box>
      <RangeMatrix
        panels={PRIORITIES.map((priority) => {
          const landscape = landscapeOf(priority)
          const meta = HABITAT_META[landscape]
          return {
            key: priority,
            label: `Prioritize ${meta.label.toLowerCase()}`,
            icon: <HabitatIcon landscape={landscape} />,
            color: meta.baseColor,
            focus: priorityGroupFocus(focus, priority),
          }
        })}
        levels={RESTORATION_LEVELS.map((level) => ({
          key: level,
          label: `${LEVEL_LABELS[level]} restoration`,
        }))}
        cell={cell}
        ticks={scaleTicks.map((tick) => ({
          at: x(tick),
          label: compactNumber(tick),
          color: tick < 0 ? LOSS_COLOR : undefined,
        }))}
        zeroAt={showsZero ? x(0) : undefined}
        ariaLabel={`${title} in ${unit}, low to high, for the nine scenarios`}
      />
    </Box>
  )
}
