// Land cover change for the nine scenarios: forest cover lost to the left of zero, meadow
// wetland, marsh and riparian habitat gained to the right, each range named by its
// restoration level.
import { Box, Stack, Typography } from '@mui/material'
import { chart, palette } from '@/theme'
import { ChartTitle } from './ChangeRangeChart'
import { LOSS_COLOR, compactNumber } from './chartUtils'
import { HABITAT_META, LEVEL_LABELS, PRIORITIES, RESTORATION_LEVELS, landscapeOf } from './habitats'
import { priorityGroupFocus, scenarioRowFocus, type ScenarioFocus } from './scenarioFocus'
import RangePlot, { type RangePlotRow } from './RangePlot'
import type { WatershedOutcome, WatershedOutcomeMetric } from './types'

type Category = 'forest' | 'meadow' | 'marsh' | 'riparian'

const ramp = (habitat: keyof typeof chart.watershed.habitat) => {
  const { light, mid, base } = chart.watershed.habitat[habitat]
  return [light, mid, base] as [string, string, string]
}

const CATEGORIES: Array<{
  key: Category
  label: string
  metric: WatershedOutcomeMetric
  color: string
  shades: [string, string, string]
}> = [
  {
    key: 'forest',
    label: 'Forests',
    metric: 'forestCover',
    color: HABITAT_META.forests.baseColor,
    shades: ramp('forests'),
  },
  {
    key: 'meadow',
    label: 'Meadows',
    metric: 'meadowWetland',
    color: HABITAT_META.meadows.baseColor,
    shades: ramp('meadows'),
  },
  {
    key: 'marsh',
    label: 'Floodplain Marsh / Wetland',
    metric: 'marsh',
    color: chart.watershed.habitat.marsh.base,
    shades: ramp('marsh'),
  },
  {
    key: 'riparian',
    label: 'Riparian',
    metric: 'riparian',
    color: chart.watershed.habitat.marsh.base,
    shades: ramp('marsh'),
  },
]

const FOREST_EXTENT = 2_000_000
const HABITAT_EXTENT = 200_000
const FOREST_TICKS = [-2_000_000, -1_500_000, -1_000_000, -500_000]
const HABITAT_TICKS = [50_000, 100_000, 150_000, 200_000]

function LegendItem({ color, label, range }: { color: string; label: string; range?: boolean }) {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
      <Box
        aria-hidden
        sx={{ width: range ? 40 : 12, height: range ? 3 : 12, borderRadius: 999, bgcolor: color }}
      />
      <Typography variant="body1" component="span" sx={{ color: 'base.200' }}>
        {label}
      </Typography>
    </Box>
  )
}

/** Scale positions: forest loss fills the left half, habitat gains the right. */
const forestAt = (value: number) =>
  0.5 - (Math.min(Math.abs(value), FOREST_EXTENT) / FOREST_EXTENT) * 0.5
const habitatAt = (value: number) =>
  0.5 + (Math.min(Math.max(value, 0), HABITAT_EXTENT) / HABITAT_EXTENT) * 0.5

export default function LandCoverChart({
  outcomes,
  focus,
}: {
  outcomes: WatershedOutcome[]
  /** The scenario followed through the charts, if any. */
  focus?: ScenarioFocus
}) {
  const recordFor = (priority: string, level: string, metric: WatershedOutcomeMetric) =>
    outcomes.find(
      (record) =>
        record.level === level && record.priority === priority && record.metric === metric,
    )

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
      ...CATEGORIES.flatMap((category): RangePlotRow[] => [
        {
          kind: 'subgroup',
          key: `${priority}-${category.key}`,
          label: category.label,
          color: category.color,
          focus: priorityGroupFocus(focus, priority),
        },
        ...RESTORATION_LEVELS.map((level, levelIndex): RangePlotRow => {
          const shade = category.shades[levelIndex]
          const record = recordFor(priority, level, category.metric)
          const scenario = `${LEVEL_LABELS[level]} restoration, prioritize ${meta.label.toLowerCase()}`
          const base = {
            kind: 'row' as const,
            key: `${priority}-${category.key}-${level}`,
            label: LEVEL_LABELS[level],
            color: shade,
            focus: scenarioRowFocus(focus, { priority, level }),
            focusColor: meta.baseColor,
            onSelect: focus && (() => focus.onPick({ priority, level })),
          }
          if (!record) return base
          if (category.key === 'forest') {
            const lessLoss = Math.max(record.low, record.high)
            const moreLoss = Math.min(record.low, record.high)
            return {
              ...base,
              mark: {
                from: forestAt(moreLoss),
                to: forestAt(lessLoss),
                fromLabel: compactNumber(moreLoss),
                toLabel: compactNumber(lessLoss),
                color: shade,
                description: `${scenario}: forest cover ${compactNumber(moreLoss)} to ${compactNumber(lessLoss)} acres`,
              },
            }
          }
          return {
            ...base,
            mark: {
              from: habitatAt(record.low),
              to: habitatAt(record.low),
              toLabel: compactNumber(record.low),
              color: shade,
              description: `${scenario}: ${category.label.toLowerCase()} ${compactNumber(record.low)} acres`,
            },
          }
        }),
      ]),
    ]
  })

  return (
    <Box component="figure" sx={{ m: 0 }}>
      <Box component="figcaption">
        <ChartTitle title="Land cover change" unit="acres" />
      </Box>
      <Stack
        direction="row"
        useFlexGap
        sx={{ flexWrap: 'wrap', columnGap: 3, rowGap: 1, mt: 1, mb: 2 }}
      >
        {CATEGORIES.map((category) => (
          <LegendItem
            key={category.key}
            color={category.color}
            label={category.label}
            range={category.key === 'forest'}
          />
        ))}
      </Stack>
      <RangePlot
        rows={rows}
        ticks={[
          ...FOREST_TICKS.map((tick) => ({
            at: forestAt(tick),
            label: compactNumber(tick),
            color: LOSS_COLOR,
          })),
          { at: 0.5, label: '0' },
          ...HABITAT_TICKS.map((tick) => ({ at: habitatAt(tick), label: compactNumber(tick) })),
        ]}
        zeroAt={0.5}
        zoneLabels={{
          left: 'Forest cover change',
          leftColor: LOSS_COLOR,
          right: 'Habitat cover change',
          rightColor: palette.base[200],
        }}
        ariaLabel="Land cover change for the nine scenarios, in acres. Forest cover change is a low-to-high range left of zero; meadow, marsh and riparian habitat gains are points right of zero."
      />
    </Box>
  )
}
