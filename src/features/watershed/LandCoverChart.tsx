// Land cover change for the nine scenarios: forest cover thinned over 50 years, then the
// meadow wetland, floodplain marsh and riparian habitat gained, each as its own matrix.
import { Stack } from '@mui/material'
import { jtSpacing } from '@/theme'
import ChangeRangeChart from './ChangeRangeChart'
import type { ScenarioFocus } from './scenarioFocus'
import type { WatershedOutcome, WatershedOutcomeMetric } from './types'

const CATEGORIES: Array<{ metric: WatershedOutcomeMetric; title: string }> = [
  { metric: 'forestCover', title: 'Forest cover change' },
  { metric: 'meadowWetland', title: 'Meadow wetland gained' },
  { metric: 'marsh', title: 'Floodplain marsh and wetland gained' },
  { metric: 'riparian', title: 'Riparian habitat gained' },
]

export default function LandCoverChart({
  outcomes,
  focus,
}: {
  outcomes: WatershedOutcome[]
  /** The scenario followed through the charts, if any. */
  focus?: ScenarioFocus
}) {
  return (
    <Stack spacing={jtSpacing.gap.xl}>
      {CATEGORIES.map(({ metric, title }) => (
        <ChangeRangeChart
          key={metric}
          title={title}
          unit="acres"
          records={outcomes.filter((record) => record.metric === metric)}
          focus={focus}
        />
      ))}
    </Stack>
  )
}
