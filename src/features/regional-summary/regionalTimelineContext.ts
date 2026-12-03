import {
  aTunnelDiversionPeriods,
  bolsterGateClosures,
  callingOnReservesReleasePeriods,
  WATER_YEAR_START,
} from '@/content/modelRuns'

export interface RegionalTimelineContextPeriod {
  id: string
  label: string
  startDate: string
  endDate: string
}

const drySeasonPeriods: readonly RegionalTimelineContextPeriod[] = [
  {
    id: 'dry-season-2018-19',
    label: 'Dry Season',
    startDate: WATER_YEAR_START.wet2019,
    endDate: '2019-03-31',
  },
  {
    id: 'dry-season-2019-20',
    label: 'Dry Season',
    startDate: WATER_YEAR_START.dry2020,
    endDate: '2020-03-31',
  },
  {
    id: 'dry-season-2020-21',
    label: 'Dry Season',
    startDate: WATER_YEAR_START.critical2021,
    endDate: '2020-11-29',
  },
]

/** Edit the scenario-specific contextual bands displayed above the salinity events here. */
/** The same operating schedules apply with and without sea level rise. */
export function getRegionalTimelineContextPeriods(
  scenarioSlug: string,
): readonly RegionalTimelineContextPeriod[] {
  if (scenarioSlug === 'bolster-and-fortify') return bolsterGateClosures

  if (scenarioSlug === 'calling-on-reserves') {
    // September–October's small increase sits too close to December's for both labels to fit.
    return callingOnReservesReleasePeriods.map((period) =>
      period.id === 'higher-2019-09' ? { ...period, label: '' } : period,
    )
  }

  // When the tunnel draws water at the north Delta intakes, as charted on the method page.
  if (scenarioSlug === 'a-tunnel') return aTunnelDiversionPeriods

  if (scenarioSlug === 'new-green-watershed' || scenarioSlug === 'eco-machine') {
    return drySeasonPeriods
  }

  return []
}
