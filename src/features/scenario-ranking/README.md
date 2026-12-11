# Scenario ranking

The views behind **Scenario ranking** (`/scenarios/ranking`, `RankingPage.tsx`): **By scenario**
(`components/by-scenario/`) and **By criterion** (`/scenarios/ranking/by-criterion`, under
`components/by-criterion/`).

## Changing numbers and team text: `data/`

There is one file per criterion: `ecology.ts`, `recreation.ts`, `environmentalJustice.ts`,
`economy.ts` and `ecoCultural.ts`, plus `waterQuality.ts` (Water Quality & Regulation), a proposed sixth criterion (draft) that
is ranked with the others but has no evaluation page yet. Every file has the same shape (`data/types.ts`):

| Field                | What it holds                                                                      |
| -------------------- | ---------------------------------------------------------------------------------- |
| `text`               | Criterion takeaway, caveats, the score's info card, period/place info, place names |
| `rows`               | The adaptation table's rows: names, units, notes, sources, each metric's info card |
| `outflowRows`        | The same for the tiered outflow table                                              |
| `current`            | Today's climate, by scenario (`bau`, `em`, `ngw`, …, `hist`, `more`, `less`)       |
| `seaLevelRise`       | The same with sea level rise, or `'sameAsCurrent'`                                 |
| `seaLevelRiseStatus` | `'pending'` shows the "results not in yet" notice                                  |

Under each scenario, values are keyed by row id:

| Field                               | What it holds                                                        |
| ----------------------------------- | -------------------------------------------------------------------- |
| `takeaway`                          | The takeaway in a score cell's card: a lead, then labelled points    |
| `scores`                            | −5…+5 scores                                                         |
| `measures`                          | Measured values; a number, `null`, or `{ place: { period: value } }` |
| `ranks`, `steps`                    | Ranks, and the arrows drawn beside a cell                            |
| `conditionsMet`                     | Which condition rows this scenario puts in place                     |
| `wetlandLevels`, `wetlandTakeaways` | New Green Watershed only: the 25% and 100% wetland variants          |

Baselines (`bau`, `csbau`, `hist`) hold absolute measures only. Their scores are 0 by definition;
`model/tables.ts` fills them in, so do not write them.

Criterion names and colors on the tabs (Ecology, Recreation, …) are in `model/teams.ts`.

## Changing general words: `tableText.ts`

| Section           | What it names                                                    |
| ----------------- | ---------------------------------------------------------------- |
| `scenarioName`    | A scenario's name in the table (wording: `src/content/names.ts`) |
| `SCENARIO_GROUPS` | "Changes to landscape" / "Changes to water flow"                 |
| `PLACE_TRAYS`     | Which place tabs sit together, and each group's heading          |
| `UI`              | Headings, buttons, legend, empty-cell words ("Forthcoming", N/A) |
| `PERIOD_MONTHS`   | Each period's months in the TIME PERIOD info card                |

## Changing layout and look

The page itself: `RankingPage.tsx` lays out the hero (`components/RankingHero.tsx`, where the
view is chosen) and the chosen view.

By scenario, in `components/by-scenario/`:

| File                       | What is in it                                                           |
| -------------------------- | ----------------------------------------------------------------------- |
| `ByScenarioView.tsx`       | The view's sections in order: intro, overall ranking, heads-up, weights |
| `OverallRankingChart.tsx`  | The overall ranking, with each scenario's criterion breakdown           |
| `WeightedRankingChart.tsx` | The priority controls and the re-ranked list                            |
| `CriteriaKey.tsx`          | The intro's key of the six criteria and the −5…+5 strip                 |
| `ScoreScale.tsx`           | Legend, score bar and scale guide both charts share                     |
| `scoreFormat.ts`           | The −5…+5 scale, rank labels and missing-score words                    |
| `HeadsUp.tsx`              | The caveats between the two charts                                      |

By criterion, in `components/by-criterion/`:

| File                 | What is in it                                                                        |
| -------------------- | ------------------------------------------------------------------------------------ |
| `CriterionTable.tsx` | The view's shell: criterion tabs, takeaway + caveats, heading, controls + table      |
| `Rail.tsx`           | The controls: conditions, time period, place tabs and info card, scenario chips      |
| `ScenarioPicker.tsx` | Below md: the one scenario on screen (phone stepper, sm list) and the pager under it |
| `TableHeader.tsx`    | The sentence over the table, the Table/Map switch, the legend                        |
| `Matrix.tsx`         | The table: heads, score rows, measure rows, cells, bars, best-in-row dot             |
| `CellCards.tsx`      | Cards opened by a click: a cell's numbers (lookup), a score's definition (explainer) |
| `Explainer.tsx`      | The one info-card shell: heading, sections, pairs, the −5…+5 scale                   |
| `Maps.tsx`           | The map view                                                                         |
| `Pins.tsx`           | Pinned views and notes (hidden: `SHOW_PINS` in `CriterionTable.tsx`)                 |
| `controls.tsx`       | Shared pieces: criterion tabs (a picker below md), scenario chip, group title        |
| `styles.ts`          | Shared styles: page padding, popover card                                            |

The pill switch (`Segmented`) and focus ring are site-wide, in `src/ui/`. Sizes, row heights and
widths are theme tokens under `ranking` in `src/theme/theme.ts`; text styles are variants in
`src/theme/typography.ts`.

## Behaviour (rarely edited)

| File                                           | What is in it                                                                |
| ---------------------------------------------- | ---------------------------------------------------------------------------- |
| `components/by-criterion/useCriterionTable.ts` | State: which scenarios, place, period, open rows; the two scenario groups    |
| `model/tables.ts`                              | Builds both tables from `data/`, fills baseline zeros, adds the +30% column  |
| `model/criteria.ts`                            | The row model (`CriterionNode`) and scenario keys                            |
| `model/cells.ts`, `model/cellValue.ts`         | What a cell holds: a value, its difference from baseline, or why it is empty |
| `model/mapModel.ts`                            | Which measures the map can draw, and how they group into tabs                |
| `model/scenarioScores.ts`                      | Each scenario's criterion scores, for By scenario                            |
| `components/regions/`                          | Region shapes, keys, labels and legends for the map views                    |

## Public vote (By scenario, last section)

Visitors split 10 points among the six scenarios; each vote is stored as the scenarios' shares
(summing to 1) plus the server's timestamp, and everyone's totals update live. There is no
server of our own: the page writes to and listens on a Firestore collection (`scenarioVotes`).

| File                                     | What is in it                                                          |
| ---------------------------------------- | ---------------------------------------------------------------------- |
| `components/by-scenario/VoteSection.tsx` | The ballot, the visitor's own split after voting, and the live results |
| `model/votes.ts`                         | The vote's shape, the points budget, validation and tallying           |
| `model/voteBackend.ts`                   | Firestore: submitting, and the live tally (aggregate + listener)       |
| `/firestore.rules`                       | Server-side check: exact keys, shares 0–1 summing to 1, no edits       |

Setup: create a Firebase project with Firestore, register a web app, and set
`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID` and `VITE_FIREBASE_APP_ID` in `.env` (and in
the build that deploys the site). Publish the rules with `firebase deploy --only firestore:rules`
or paste them into the console. Without the variables, `npm run dev` runs a demo that keeps votes
in the tab, and a production build hides the section.
