import type { ScenarioKey } from '@/content/names'

/** The four strategy areas of the Delta Adapts Adaptation Plan. */
export type StrategyAreaKey = 'FL' | 'ECO' | 'AG' | 'WSR'

/** The adaptation scenarios the governance team scored the plan's actions against. */
export type GovernanceScenarioKey = Extract<
  ScenarioKey,
  'tunnel' | 'cor' | 'bf' | 'more' | 'em' | 'ngw'
>

/**
 * One Adaptation Plan action. A score is the team's alignment code for one scenario:
 * A 1.00 core (implemented in the scenario), B 0.75 intermediate (partly implemented),
 * C 0.50 peripheral (loosely associated or supportive), E 0.10 broadly beneficial
 * (incidentally supports salinity management), X 0 unrelated.
 */
export interface GovernanceAction {
  /** FL-1-1, ECO-3-2, ... */
  id: string
  /** The strategy the action belongs to: FL-1, ECO-3, ... */
  strategy: string
  area: StrategyAreaKey
  text: string
  scores: Record<GovernanceScenarioKey, number>
  /** The lead organizations the plan names for the action's strategy. */
  leads: LeadKey[]
  /** How many partner organizations the strategy names. */
  partners: number
}

/**
 * The organizations that lead the plan's strategies. Water suppliers, water utilities
 * and reservoir operators are groups rather than agencies and share `suppliers`.
 */
export type LeadKey =
  'cnra' | 'dsc' | 'dwr' | 'swrcb' | 'conservancy' | 'cdfa' | 'suppliers' | 'deltaAgencies'
