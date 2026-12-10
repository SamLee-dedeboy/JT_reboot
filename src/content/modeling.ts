// The modeling pages' words and facts: the method page's sections, the three baselines, how each
// future is built, the models' outputs and simulation periods. src/features/scenario-modeling keeps
// layout.
import { scenarioName, scenarioSlug } from './names'

/** The rail on the method page (/scenarios/modeling/method); `barLabel` is the name in the lg section bar. */
export const methodNavigation = [
  { id: 'approaches', label: 'Two ways to model a future', barLabel: 'Two approaches' },
  { id: 'scenarios', label: 'How each scenario is modeled', barLabel: 'Each scenario' },
  { id: 'shared-baseline', label: 'Three baselines' },
  { id: 'models', label: 'The models behind the runs', barLabel: 'The models' },
  { id: 'see-results', label: 'Saltier and fresher' },
] as const

const outflowMethod =
  'These runs apply a statistical change to the amount of Delta outflow through changes in exports.'

export const outflowVariations = [
  {
    id: 'minus10',
    group: 'outflow',
    label: '−10% Delta outflow',
    detailTitle: 'Less water flows out of the Delta',
    lead: `${outflowMethod} A 10% decrease allows saltwater to move farther inland, potentially intensifying existing challenges for Delta communities, ecosystems, and water users.`,
  },
  {
    id: 'plus30',
    group: 'outflow',
    label: '+30% Delta outflow',
    detailTitle: 'More water flows out of the Delta',
    lead: `${outflowMethod} A 30% increase generally pushes saltwater farther toward the ocean, potentially reducing salinity in the Delta.`,
  },
] as const

export const implementationDetails = [
  {
    id: 'eco',
    group: 'landscape',
    slug: scenarioSlug('em'),
    label: scenarioName('em', 'scenarioStory'),
    detailTitle: 'Two areas restored',
    lead: 'The model reshapes the landscape at two places.',
  },
  {
    id: 'ngw',
    group: 'landscape',
    slug: scenarioSlug('ngw'),
    label: scenarioName('ngw', 'scenarioStory'),
    detailTitle: 'Six areas restored',
    lead: 'The model keeps both Eco Machine areas and adds four more.',
  },
  {
    id: 'bolster',
    group: 'landscape',
    slug: scenarioSlug('bf'),
    label: scenarioName('bf', 'scenarioStory'),
    detailTitle: 'When the Franks Tract gates close',
    lead: 'Two operable gates at Franks Tract close three times in the run, limiting saltwater movement along the freshwater corridor.',
  },
  {
    id: 'tunnel',
    group: 'flow',
    slug: scenarioSlug('tunnel'),
    label: scenarioName('tunnel', 'scenarioStory'),
    detailTitle: 'When the tunnel draws water',
    lead: 'A Tunnel is based on the Bethany Reservoir Alignment of the proposed Delta Conveyance Project. Each bar is one month’s diversion into the tunnel at the north Delta intakes, in cubic feet per second (cfs), drawn below the line because that water leaves the river. CalSim Baseline has no tunnel, so every bar is also the change from it.',
  },
  {
    id: 'reserves',
    group: 'flow',
    slug: scenarioSlug('cor'),
    label: scenarioName('cor', 'scenarioStory'),
    detailTitle: 'How Shasta Dam releases change',
    lead: 'Each bar is one month’s release at Shasta Dam, in cubic feet per second (cfs), compared with CalSim Baseline. Shading marks periods of higher flow above the line and lower flow below it.',
  },
] as const

/** The two ways a future is modeled; every outflow variation and adaptation scenario is one. */
export const modelingApproaches = [
  {
    id: 'geometry',
    title: 'Geometry-based',
    changes: 'Changes to landscape',
    body: 'The model’s landscape changes: restored wetlands, landforms, and operable gates. Inflows stay the same.',
    count: '3 adaptation scenarios, compared with Baseline',
  },
  {
    id: 'flow',
    title: 'Flow-based',
    changes: 'Changes to water flow',
    body: 'The landscape stays as it is and the water changes: how much flows out of the Delta, when Shasta Dam releases, or how much a tunnel diverts.',
    count: '2 outflow variations and 2 adaptation scenarios',
  },
] as const

/** Which approach each future takes, and the baseline it is read against. */
export const approachOf = (future: Future) =>
  future.group === 'landscape' ? ('geometry' as const) : ('flow' as const)

export const baselineOf = (future: Future) =>
  future.group === 'outflow'
    ? scenarioName('hist')
    : future.group === 'landscape'
      ? 'Baseline'
      : 'CalSim Baseline'

/** Every future, grouped by approach, for the method page's picker. */
export const futuresByApproach = [
  {
    id: 'geometry',
    title: modelingApproaches[0].changes,
    options: implementationDetails.filter(({ group }) => group === 'landscape'),
  },
  {
    id: 'flow',
    title: modelingApproaches[1].changes,
    options: [
      ...outflowVariations,
      ...implementationDetails.filter(({ group }) => group === 'flow'),
    ],
  },
]

export const ecoMachineAreas = [
  {
    name: 'Suisun Marsh',
    body: 'Managed wetlands become tidal wetlands, directing tidal energy toward the marsh.',
  },
  {
    name: 'Franks Tract',
    body: 'Landforms built inside the tract, following the Franks Tract Futures design, mostly block salty water from moving farther into the Delta.',
  },
] as const

// Distilled from the CalSim modelers' description of run s0065 and the DCP Operations Plan (Aug 2024).
export const tunnelDiversionRules = [
  {
    name: 'Enough river flow to bypass',
    body: 'The intakes divert only while the Sacramento River carries more than a required bypass flow past them. The bypass flow and the diversion limit change by month and with upstream river flow, mainly at Wilkins Slough.',
  },
  {
    name: 'Salinity in the western Delta',
    body: 'When there is room to divert and doing so helps keep Jersey Point and Emmaton fresh, or takes less water to do it, the model draws that water through the tunnel instead of the south Delta pumps.',
  },
  {
    name: 'Summer flow through the Delta',
    body: 'From July to September, low total exports usually switch the tunnel off so that water keeps moving through the south Delta. The model treats this as a preference, not a fixed rule.',
  },
  {
    name: 'Healthy Rivers and Landscapes flows',
    body: 'The run also carries the tributary flow targets from the same 2025 climate adaptation study, which could not be separated from the tunnel in the time available.',
  },
] as const

export const newGreenWatershedAreas = [
  { name: 'Suisun Marsh', inEcoMachine: true },
  { name: 'Franks Tract', inEcoMachine: true },
  { name: 'Dutch Slough', inEcoMachine: false },
  { name: 'Egbert Tract', inEcoMachine: false },
  { name: 'Hastings Tract', inEcoMachine: false },
  { name: 'Northern Cache Slough Complex', inEcoMachine: false },
] as const

export const baselineRows = [
  {
    baseline: scenarioName('hist'),
    description: 'Current conditions modeled in SCHISM.',
    model: 'SCHISM',
    approach: 'flow',
    changes: ['Amount of Delta outflow', 'through changes in exports'],
    group: 'outflow',
    scenarios: '2 outflow variations',
  },
  {
    baseline: 'Baseline',
    description:
      'Current conditions modeled in RMA, including planned restoration at sites such as Little Egbert Tract and Prospect Island.',
    model: 'RMA',
    approach: 'geometry',
    changes: ['Landscape'],
    group: 'landscape',
    scenarios: '3 adaptation scenarios',
  },
  {
    baseline: 'CalSim Baseline',
    description:
      'Current conditions modeled in RMA on the same landscape as Baseline, driven by CalSim flows.',
    model: 'RMA',
    approach: 'flow',
    changes: ['Water flow'],
    group: 'flow',
    scenarios: '2 adaptation scenarios',
  },
] as const

// Water age sits last: unlike the other two, it exists only as snapshots, and only in RMA.
export const modeledOutputs = [
  {
    title: 'Salinity',
    body: 'Electrical conductivity (EC) shows how salty or fresh the water is and how the salinity boundary moves through the Delta.',
  },
  {
    title: 'Water temperature',
    body: 'Modeled temperature helps identify when and where conditions may support or stress temperature-sensitive species.',
  },
  {
    title: 'Water age',
    body: 'The time since water entered an area helps identify slow-moving conditions that may favor harmful algal blooms.',
    availability: 'We only have snapshots of water age, not a full time series.',
    adaptationOnly: true,
  },
] as const

/** Each model's run on its own axis, sized in days from the start of spin-up. */
export const simulationTimelines = {
  schism: {
    ariaLabel:
      'SCHISM timeline: spin-up from August 11 to September 30, 2020, then critical water year 2021 and the start of critical water year 2022, ending January 1, 2022.',
    days: 508,
    spinUpLabel: 'Spin-up, Aug 11–Sep 30, 2020',
    // Too narrow to hold its own label, so the last period is named above it.
    endLabel: 'Critical water year 2022',
    periods: [
      { days: 51, tone: 'spinUp' },
      { days: 365, label: 'Critical water year 2021', tone: 'critical' },
      { days: 92, tone: 'critical', divided: true },
    ],
    ticks: [
      { day: 51, label: 'Oct 2020' },
      { day: 416, label: 'Oct 2021' },
      { day: 508, label: 'Jan 2022' },
    ],
  },
  rma: {
    ariaLabel:
      'RMA timeline: spin-up in August and September 2018, wet water year 2019, dry water year 2020, then critical water year 2021 for October and November 2020.',
    days: 853,
    spinUpLabel: 'Spin-up, Aug–Sep 2018',
    endLabel: 'Critical water year 2021, Oct–Nov 2020',
    periods: [
      { days: 61, tone: 'spinUp' },
      { days: 365, label: 'Wet water year 2019', tone: 'wet' },
      { days: 366, label: 'Dry water year 2020', tone: 'dry' },
      { days: 61, tone: 'critical', divided: true },
    ],
    ticks: [
      { day: 61, label: 'Oct 2018' },
      { day: 426, label: 'Oct 2019' },
      { day: 792, label: 'Oct 2020' },
    ],
  },
} as const

export type MethodSectionId = (typeof methodNavigation)[number]['id']

export type Implementation = (typeof implementationDetails)[number]

export type ImplementationId = Implementation['id']

export type OutflowVariation = (typeof outflowVariations)[number]

export type Future = OutflowVariation | Implementation

export type FutureId = Future['id']

export type StationModel = keyof typeof simulationTimelines

export type SimulationPeriodData = (typeof simulationTimelines)[StationModel]['periods'][number]
