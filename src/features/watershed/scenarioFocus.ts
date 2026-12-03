// Following one scenario through the outcome charts: which scenario is in focus, whether the
// other eight stay faded beside it or drop out, and how each chart row should then look.
import type { RangePlotFocus } from './RangePlot'
import type { PriorityLandscape, RestorationLevel } from './types'

export interface ScenarioKey {
  priority: PriorityLandscape
  level: RestorationLevel
}

/** What happens to the other eight scenarios while one is in focus. */
export type OthersMode = 'faded' | 'hidden'

export interface ScenarioFocus {
  /** The scenario in focus, or null to show all nine alike. */
  scenario: ScenarioKey | null
  others: OthersMode
  /** Focuses a scenario, or returns to all nine when it is already in focus. */
  onPick: (scenario: ScenarioKey) => void
}

export const isSameScenario = (a: ScenarioKey | null, b: ScenarioKey) =>
  a !== null && a.priority === b.priority && a.level === b.level

/** How one scenario's row looks under the current focus. */
export function scenarioRowFocus(
  focus: ScenarioFocus | undefined,
  scenario: ScenarioKey,
): RangePlotFocus | undefined {
  if (!focus?.scenario) return undefined
  if (isSameScenario(focus.scenario, scenario)) return 'focused'
  return focus.others === 'hidden' ? 'hidden' : 'faded'
}

/** How a prioritized landscape's heading (and anything under it) looks under the focus. */
export function priorityGroupFocus(
  focus: ScenarioFocus | undefined,
  priority: PriorityLandscape,
): RangePlotFocus | undefined {
  if (!focus?.scenario || focus.scenario.priority === priority) return undefined
  return focus.others === 'hidden' ? 'hidden' : 'faded'
}
