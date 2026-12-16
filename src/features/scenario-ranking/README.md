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
(summing to 1) plus the server's timestamp, and everyone's totals update live. A visitor may add
a zipcode and a comment. There is no server of our own: the page writes to and reads from two
Firestore collections.

- `scenarioVotes`: the votes, each with its zipcode if one was given. Anyone can read them.
- `scenarioVoteComments`: the comments, each under its vote's id with a copy of that vote. Anyone
  can read them, and they show on the page as soon as they are sent.

**Taking a comment down:** in the Firebase console, open Firestore > `scenarioVoteComments` and delete
it. The vote it came with still counts.

After voting, the map shows votes by place, grouped by how far it is zoomed in
(`by-scenario/votePlaces.ts`): regions below zoom 6 (`VOTE_REGIONS_BELOW` in `src/map/cameras.ts`),
then zipcodes. Zipcodes whose circles would touch are one circle, named for the one with the most
votes ("Los Angeles area"), and split as the map zooms in, down to a circle per zipcode. There is no
minimum: one vote is enough for a circle, as the form says zipcodes are public. The Delta and
Statewide buttons only move the
map. Which zipcodes are in which region is in `model/voteRegions.ts`; those outside California are
left off. A circle's name has its zipcode only when its town has several circles. The list covers the places in view. Pick a future to
see where it is favored, or a place to see what it favors. Places are ranked by the number of parts
they gave (10 per person). With a future picked, green marks the places it won; with a place
picked, green marks the future with the most water overall, as in the tanks. Only the six tanks show
percentages; everything else is in parts. Zipcodes are placed and named by Mapbox's geocoder. Each
visitor's results read every vote that has a zipcode (up to 2,000) and the newest comments (up
to 200); Firestore's free plan allows 50,000 reads a day.

| File                                           | What is in it                                                        |
| ---------------------------------------------- | -------------------------------------------------------------------- |
| `components/by-scenario/VoteSection.tsx`       | The ballot, and the visitor's own split after voting                 |
| `components/by-scenario/VoteDetailsFields.tsx` | The optional zipcode and comment                                     |
| `components/by-scenario/VoteResults.tsx`       | After voting: the six tanks over the map, and the comments           |
| `components/by-scenario/VotePlacesMap.tsx`     | The map: a circle per zipcode, area or region                        |
| `components/by-scenario/VotePlacesList.tsx`    | The ranked list over the map                                         |
| `model/votes.ts`                               | The vote's shape, the points budget, validation and tallying         |
| `model/voteBackend.ts`                         | Firestore: submitting, the live tally, and the zipcodes and comments |
| `model/demoVotes.ts`                           | Made-up votes and comments for the demo backend                      |
| `components/by-scenario/votePlaces.ts`         | The circles for a zoom: their names, votes and what is inside        |
| `model/placeClusters.ts`                       | Nearby zipcodes into one circle                                      |
| `model/voteRegions.ts`                         | The statewide regions and the zipcodes in each                       |
| `model/zipcodePlaces.ts`                       | Where a zipcode is, from Mapbox                                      |
| `model/placeLabels.ts`                         | Which side of its circle each map label goes                         |
| `/firestore.rules`                             | Server-side checks: exact keys, valid shares, no edits               |

Setup: create a Firebase project with Firestore, register a web app, and set
`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID` and `VITE_FIREBASE_APP_ID` in `.env` (and in
the build that deploys the site). Publish the rules with `firebase deploy --only firestore:rules`
or paste them into the console; publish a change to the rules before deploying the site that needs
it, or votes with the new fields are refused. Without the variables, `npm run dev` runs a demo with sample results that
keeps your vote in the tab, and a production build hides the section.
