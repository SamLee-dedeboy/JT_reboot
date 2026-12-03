// The scenarios landing page's words: the hero, the four sticky panels, the adaptation
// scenario cards and the next steps. src/features/scenario-narration keeps only layout.
import { assetUrl } from '@/utils/baseUrl'
import { scenarioName } from './names'

export const LANDING_HERO = {
  title: 'Choose a future to explore',
  body: 'Start with current operations, then move through outflow variations and adaptation pathways to compare what different Delta futures ask of communities, ecosystems, and water systems.',
}

/** The page's sections, in order: each panel's anchor, rail label, heading, text and color. */
export const LANDING_PANELS = [
  {
    id: 'current-operations',
    railLabel: 'Current Operations',
    title: 'Understand Current Operations',
    body: 'Review the current operations and understand the key parameters that shape how we model the Delta.',
    bgcolor: 'base.700',
    image: '/images/scenarios/web/business-as-usual.webp',
  },
  {
    id: 'tiered-outflows',
    railLabel: 'Outflow Variations',
    title: 'Explore Outflow Variations',
    body: 'How does increasing or decreasing how much water flows through the Delta change salinity relative to current operations?',
    bgcolor: 'base.500',
  },
  {
    id: 'adaptation-scenarios',
    railLabel: 'Adaptation Scenarios',
    title: 'Explore Adaptation Scenarios',
    body: 'How do five potential adaptation strategies shape communities, ecosystems, and water systems across the Delta?',
    bgcolor: 'base.800',
  },
  {
    id: 'whats-next',
    railLabel: "What's Next?",
    title: "What's next?",
    bgcolor: 'base.700',
  },
] as const

/**
 * The photo each section opens with below lg, where the panels stack into full-screen
 * sections. Adaptation scenarios has none: its cards carry their own photos.
 */
export const LANDING_SECTION_PHOTOS = {
  'current-operations': '/images/scenarios/web/business-as-usual.webp',
  'tiered-outflows': '/images/scenarios/web/outflow.webp',
  'whats-next': '/images/scenarios/web/delta-aerial.webp',
} as const

/**
 * The three outflow variations, each with the cell it fills on the desktop outflow panel.
 * Only Current operations carries an eyebrow; the other two are named by their titles.
 */
export const OUTFLOW_VARIATIONS: {
  key: 'current' | 'saltier' | 'fresher'
  eyebrow?: string
  title: string
  body: string
  gridArea: string
}[] = [
  {
    key: 'current',
    eyebrow: 'Current operations',
    title: scenarioName('bau'),
    body: 'Begin with this starting point before changing Delta outflow assumptions.',
    gridArea: 'current',
  },
  {
    key: 'saltier',
    title: '10% Decrease in Delta outflow',
    body: 'Explore a saltier Delta, 10% decrease from current operations.',
    gridArea: 'saltier',
  },
  {
    key: 'fresher',
    title: '30% Increase in Delta outflow',
    body: 'Explore a fresher Delta, 30% increase from current operations.',
    gridArea: 'fresher',
  },
]

/** The Current Operations panel's two links; neither page is linked yet. */
export const CURRENT_OPERATIONS_LINKS: { label: string; href?: string }[] = [
  { label: 'Understand Key Parameters' },
  { label: 'Understand Salinity Basics' },
]

export const ADAPTATION_CARDS = [
  {
    title: scenarioName('em', 'scenarioStory'),
    image: assetUrl('/images/scenarios/web/eco-machine-2.webp'),
    eyebrow: '01',
    body: 'Where can tidal restoration be implemented in the Delta to strategically reduce salinity, while also creating ecological, eco-cultural, recreational, and community benefits?',
    href: '/scenarios/eco-machine',
  },
  {
    title: scenarioName('ngw', 'scenarioStory'),
    image: assetUrl('/images/scenarios/web/new-green-watershed.webp'),
    eyebrow: '02',
    body: 'In addition to tidal restoration, what if the Delta and larger watershed were holistically restored to reduce systemic risks to the Delta’s water infrastructure, transition to a more regenerative and sustainable economy, and advance Indigenous sovereignty?',
    href: '/scenarios/new-green-watershed',
  },
  {
    title: scenarioName('bf', 'scenarioStory'),
    image: assetUrl('/images/scenarios/web/bolster-fortify-2.webp'),
    eyebrow: '03',
    body: 'What if reinforced levees combined with operable gates created a more resilient freshwater corridor through the Delta?',
    href: '/scenarios/bolster-and-fortify',
  },
  {
    title: scenarioName('cor', 'scenarioStory'),
    image: assetUrl('/images/scenarios/web/calling-on-reserves.webp'),
    eyebrow: '04',
    body: 'What if the state’s major dams and reservoirs were operated differently \u2013 mainly by changing when and how water is stored and released \u2013 to improve drought resilience, manage salinity, and better support aquatic ecosystems?',
    href: '/scenarios/calling-on-reserves',
  },
  {
    title: scenarioName('tunnel', 'scenarioStory'),
    image: assetUrl('/images/scenarios/web/a-tunnel.webp'),
    eyebrow: '05',
    body: 'What if a large tunnel \u2014 the Delta Conveyance Project, or DCP—were constructed to divert freshwater from the Sacramento River during high storm flows and convey that water underground to export pumps in the South Delta?',
    href: '/scenarios/a-tunnel',
  },
]

/** The What's next lead: the first words in the accent color, then the rest. */
export const NEXT_STEPS_LEAD = {
  emphasis: 'Dive deeper into the scenarios',
  body: 'see where and when salinity changes, how six criteria evaluate each future, and how the futures rank when you set the priorities.',
}

export const NEXT_STEPS = [
  {
    number: '01',
    title: 'Scenario Modeling',
    body: 'See where and when salinity changes across the Delta for the outflow variations and the adaptation scenarios, including the adaptation scenarios with two feet of sea-level rise.',
    label: 'Explore modeling',
    href: '/scenarios/modeling',
  },
  {
    number: '02',
    title: 'Scenario Evaluation',
    body: 'Six criteria (water quality and regulation, ecology, environmental justice, eco-cultural restoration, recreation, and the economy) evaluate every scenario. See what each one measures, then choose a scenario to read its takeaways on one map.',
    label: 'Explore evaluation',
    href: '/scenarios/evaluation',
  },
  {
    number: '03',
    title: 'Scenario Ranking',
    body: 'Rank the futures overall and adjust how much each criterion counts, or compare every scenario within one criterion, with the evidence behind each score.',
    label: 'Explore ranking',
    href: '/scenarios/ranking',
  },
] as const
