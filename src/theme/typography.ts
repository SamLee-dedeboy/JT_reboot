import { palette } from './palette'

// Hammersmith One is always set in uppercase: every variant that uses it sets textTransform.
export const fontHeading = '"Hammersmith One", sans-serif'
export const fontBody =
  '"proxima-nova", "Nunito Sans Variable", "Nunito Sans", "Helvetica Neue", Arial, sans-serif'

export const typography = {
  fontFamily: fontBody,
  h1: {
    fontFamily: fontHeading,
    fontSize: 'clamp(2.65rem, 1.2rem + 3vw, 4rem)',
    lineHeight: 1.08,
    fontWeight: 300,
    letterSpacing: '0.02em',
    textTransform: 'uppercase',
  },
  h2: {
    fontFamily: fontHeading,
    fontSize: 'clamp(2rem, 3vw, 3.3rem)',
    lineHeight: 1.08,
    letterSpacing: '0.01em',
    textTransform: 'uppercase',
  },
  h3: {
    fontFamily: fontBody,
    fontSize: 'clamp(1.5rem, 2vw, 2rem)',
    lineHeight: 1.12,
    letterSpacing: '0.035em',
    textTransform: 'uppercase',
  },
  h4: {
    fontFamily: fontHeading,
    fontSize: 'clamp(1.4rem, 1.4vw, 1.7rem)',
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
  },
  editorialEmphasis: {
    fontFamily: fontBody,
    fontSize: 'clamp(1.4rem, 1.4vw, 1.7rem)',
    lineHeight: 1.2,
    fontWeight: 700,
    letterSpacing: '0.03em',
  },
  // A chapter title on a scroll-story card: h3, untracked and a little more open.
  chapterTitle: {
    fontFamily: fontBody,
    fontSize: 'clamp(1.5rem, 2vw, 2rem)',
    lineHeight: 1.18,
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  h5: {
    fontFamily: fontBody,
    fontSize: 'clamp(1rem, 0.7rem + 0.5vw, 1.05rem)',
    lineHeight: 1.2,
    fontWeight: 600,
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
  },
  body1: { fontSize: 'clamp(1.08rem, 0.95rem + 0.35vw, 1.35rem)', lineHeight: 1.3 },
  // A bold run inside body1 text, such as a name leading its bio.
  body1Strong: {
    fontSize: 'clamp(1.08rem, 0.95rem + 0.35vw, 1.35rem)',
    lineHeight: 1.3,
    fontWeight: 700,
  },
  bodyLarge: {
    fontSize: 'clamp(1.1875rem, 0.95rem + 0.5vw, 1.875rem)',
    lineHeight: 1.3,
  },
  // bodyLarge in bold, for a lead statement that opens a run of bodyLarge answers.
  bodyLargeStrong: {
    fontSize: 'clamp(1.1875rem, 0.95rem + 0.5vw, 1.875rem)',
    lineHeight: 1.3,
    fontWeight: 700,
  },
  // The statement on a home photo panel: body1, italic.
  photoPanelText: {
    fontSize: 'clamp(1.08rem, 0.95rem + 0.35vw, 1.35rem)',
    lineHeight: 1.3,
    fontStyle: 'italic',
  },
  body2: {
    fontSize: 'clamp(0.98rem, 0.9rem + 0.3vw, 1.2rem)',
    lineHeight: 1.25,
    color: palette.base[100],
  },
  caption: {
    fontSize: 'clamp(0.98rem, 0.85rem + 0.35vw, 1.15rem)',
    lineHeight: 1.2,
    color: palette.base[100],
  },
  button: {
    fontFamily: fontHeading,
    fontWeight: 300,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    fontSize: '1.05rem',
    lineHeight: 1.2,
    '@media (max-width: 1919.95px)': { fontSize: '0.875rem', letterSpacing: '0.065em' },
    '@media (max-width: 1399.95px)': { fontSize: '0.8rem', letterSpacing: '0.055em' },
  },
  captionSmall: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.9rem, 0.7rem + 0.16vw, 1.05rem)',
    lineHeight: 1.2,
    color: palette.base[100],
  },
  // A heading over a table's or chart's columns: small, uppercase, tracked.
  columnHead: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.9rem, 0.7rem + 0.16vw, 1.05rem)',
    lineHeight: 1.2,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    color: palette.base[100],
  },
  eyebrow: {
    fontFamily: fontHeading,
    fontSize: 'clamp(0.8rem, 0.82rem + 0.2vw, 1rem)',
    lineHeight: 1.2,
    letterSpacing: '0.22em',
    textTransform: 'uppercase',
    color: palette.brand.primaryGreen,
  },
  // A step's number before a menu heading. Body type, because the heading font's 1 is a bare bar.
  stepNumber: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.8rem, 0.82rem + 0.2vw, 1rem)',
    fontWeight: 700,
    lineHeight: 1.2,
    color: palette.brand.primaryGreen,
  },
  // The full-screen loading screen's "Loading..." label: the eyebrow's tracking, set larger.
  loaderLabel: {
    fontFamily: fontHeading,
    fontSize: '1.375rem',
    lineHeight: 1,
    letterSpacing: '0.22em',
    textTransform: 'uppercase',
    color: palette.brand.primaryGreen,
  },
  logo: {
    fontFamily: fontHeading,
    fontSize: 'clamp(1.2rem, 2vw, 2.1rem)',
    lineHeight: 1,
    fontWeight: 400,
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
    color: palette.brand.primaryGreen,
  },
  logoHero: {
    fontFamily: fontHeading,
    fontSize: 'clamp(2rem, 1.2rem + 4vw, 4.7rem)',
    lineHeight: 0.95,
    fontWeight: 300,
    letterSpacing: '0.015em',
    textTransform: 'uppercase',
    color: palette.common.white,
  },
  // A raised card's title in the heading face, such as a workshop document.
  // A card's title: h3's regular-weight uppercase body face, a step smaller.
  cardHeading: {
    fontFamily: fontBody,
    fontSize: 'clamp(1.15rem, 1rem + 0.4vw, 1.4rem)',
    fontWeight: 400,
    lineHeight: 1.15,
    letterSpacing: '0.035em',
    textTransform: 'uppercase',
  },
  cardTitle: { fontFamily: fontBody, fontSize: '1.2rem', lineHeight: 1.3, fontWeight: 700 },
  cardBody: { fontFamily: fontBody, fontSize: '1.02rem', lineHeight: 1.5 },
  meta: { fontFamily: fontBody, fontSize: '0.95rem', lineHeight: 1.3 },
  // Stands in for content that is still to come: body-sized, but lighter and quieter.
  placeholderNote: {
    fontFamily: fontBody,
    fontSize: 'clamp(1.08rem, 0.95rem + 0.35vw, 1.35rem)',
    lineHeight: 1.3,
    fontWeight: 300,
    color: palette.base[100],
  },
  controlLabel: { fontFamily: fontBody, fontSize: '0.8125rem', lineHeight: 1.2 },
  // Body text in a dashboard's controls: no larger than 18px, without a button's capitals.
  controlValue: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.98rem, 0.42rem + 0.625vw, 1.125rem)',
    lineHeight: 1.2,
    letterSpacing: 0,
    textTransform: 'none',
  },
  navigationLabel: {
    fontFamily: fontBody,
    fontSize: 'clamp(1rem, 0.7rem + 0.5vw, 1.2rem)',
    fontWeight: 700,
    letterSpacing: '0.08em',
    lineHeight: 1.25,
  },
  // The scenario story's section bar under its tabs: the button's type, a little more open,
  // so the row reads lighter than the tabs above it.
  sectionBarLabel: {
    fontFamily: fontHeading,
    fontWeight: 300,
    fontSize: '0.8rem',
    lineHeight: 1.2,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
  },
  // Nested rail entry under an eyebrow parent (e.g. team sections); one step smaller.
  navigationSubLabel: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.78rem, 0.72rem + 0.18vw, 0.92rem)',
    fontWeight: 700,
    letterSpacing: '0.04em',
    lineHeight: 1.2,
    textTransform: 'uppercase',
  },
  // Caption-size prose that runs several lines (a dropdown's description, a source note):
  // captionSmall's size with looser leading and no built-in color.
  captionProse: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.9rem, 0.7rem + 0.16vw, 1.05rem)',
    lineHeight: 1.5,
  },
  // The chosen option in a select: controlValue, bold.
  controlValueSelected: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.98rem, 0.42rem + 0.625vw, 1.125rem)',
    fontWeight: 800,
    lineHeight: 1.2,
    letterSpacing: 0,
    textTransform: 'none',
  },
  // The label on a filled TagChip: captionSmall, bold, with no color of its own.
  chipLabel: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.9rem, 0.7rem + 0.16vw, 1.05rem)',
    fontWeight: 700,
    lineHeight: 1.2,
  },
  // A map label that has to stand out from its neighbours: captionSmall's size, bold.
  mapLabelStrong: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.9rem, 0.7rem + 0.16vw, 1.05rem)',
    fontWeight: 700,
    lineHeight: 1.2,
  },
  // The head count inside a circle on the vote map.
  mapCount: { fontFamily: fontBody, fontSize: '0.94rem', fontWeight: 700, lineHeight: 1 },
  // A lighter qualifier after a TagChip's bold label ("Salmon · juvenile").
  chipQualifier: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.9rem, 0.7rem + 0.16vw, 1.05rem)',
    fontWeight: 400,
    lineHeight: 1.2,
  },
  // Dates listed under a fact: navigationSubLabel's size, regular weight, open leading.
  factDate: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.78rem, 0.72rem + 0.18vw, 0.92rem)',
    fontWeight: 400,
    letterSpacing: '0.04em',
    lineHeight: 1.5,
    textTransform: 'uppercase',
  },
  // A citation number raised beside text; sized relative to the text it follows.
  citationMark: {
    fontSize: '0.7em',
    fontWeight: 600,
    lineHeight: 0,
  },
  // A shortcut nested under a dropdown page; a quieter, sentence-case step below navigationLabel.
  navigationShortcut: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.9rem, 0.7rem + 0.3vw, 1rem)',
    fontWeight: 600,
    letterSpacing: '0.02em',
    lineHeight: 1.25,
  },
  displayNumber: {
    fontFamily: fontHeading,
    textTransform: 'uppercase',
    fontSize: 'clamp(3.5rem, 18vw, 8rem)',
    lineHeight: 0.9,
    letterSpacing: 0,
  },
  statNumber: {
    fontFamily: fontHeading,
    textTransform: 'uppercase',
    fontSize: 'clamp(2.25rem, 3vw, 3rem)',
    lineHeight: 0.9,
    letterSpacing: 0,
  },
  // statNumber for stats stacked in rows, where several sit one above another.
  statNumberCompact: {
    fontFamily: fontHeading,
    textTransform: 'uppercase',
    fontSize: 'clamp(2rem, 2.4vw, 2.5rem)',
    lineHeight: 1.15,
    letterSpacing: 0,
  },
  // A figure set inside a running sentence at h4 size, without opening up the line.
  statInline: {
    fontFamily: fontHeading,
    fontSize: 'clamp(1.4rem, 1.4vw, 1.7rem)',
    lineHeight: 1,
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
  },
  accentCardTitle: {
    fontFamily: fontBody,
    fontSize: 'clamp(1.15rem, 0.95rem + 0.65vw, 1.35rem)',
    fontWeight: 800,
    letterSpacing: 0,
    lineHeight: 1.05,
    textTransform: 'uppercase',
  },
  scenarioPanelTitle: {
    fontFamily: fontHeading,
    fontSize: 'clamp(0.72rem, 1.35vw, 1.35rem)',
    lineHeight: 1.08,
    textTransform: 'uppercase',
  },
  footerLogo: {
    fontFamily: fontHeading,
    fontSize: 'clamp(1.05rem, 1.4vw, 1.35rem)',
    lineHeight: 1.05,
    textTransform: 'uppercase',
  },
  // Dense chart labels for data-heavy internal visualizations.
  chartTitle: {
    fontFamily: fontHeading,
    fontSize: '1.1rem',
    // Hammersmith One has one weight; an h3 or h4 would otherwise draw a fake bold.
    fontWeight: 400,
    lineHeight: 1.2,
    letterSpacing: '0.02em',
    textTransform: 'uppercase',
  },
  // A chart title in a phone's narrow column: a metric's name beside its info button.
  chartTitleCompact: {
    fontFamily: fontHeading,
    fontSize: '0.95rem',
    fontWeight: 400,
    lineHeight: 1.2,
    letterSpacing: '0.02em',
    textTransform: 'uppercase',
  },
  // A unit beside a chart title. Units keep their case (µS/cm), so this is the body face.
  chartUnit: {
    fontFamily: fontBody,
    fontSize: '0.95rem',
    lineHeight: 1.2,
    letterSpacing: 0,
    textTransform: 'none',
  },
  chartLabel: {
    fontFamily: fontBody,
    fontSize: '0.72rem',
    lineHeight: 1.15,
    fontWeight: 700,
    letterSpacing: '0.02em',
    textTransform: 'uppercase',
  },
  // Inline emphasis inside a data-state sentence ("Comparing ALL SIX SCENARIOS on
  // ECOLOGY"): the selected value, set at body2's size so it sits on the same line.
  chartSentenceValue: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.98rem, 0.9rem + 0.3vw, 1.2rem)',
    lineHeight: 1.25,
    fontWeight: 700,
    letterSpacing: '0.02em',
    textTransform: 'uppercase',
  },
  // chartSentenceValue at bodyLarge's size, for a data-state sentence set large.
  sentenceValueLarge: {
    fontFamily: fontBody,
    fontSize: 'clamp(1.1875rem, 0.95rem + 0.5vw, 1.875rem)',
    lineHeight: 1.3,
    fontWeight: 700,
    letterSpacing: '0.02em',
    textTransform: 'uppercase',
  },
  // A table value that leads its row (the breakout's best in row): body2, bold.
  tableValueStrong: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.98rem, 0.9rem + 0.3vw, 1.2rem)',
    lineHeight: 1.25,
    fontWeight: 700,
  },
  chartAxis: {
    fontFamily: fontBody,
    fontSize: '0.64rem',
    lineHeight: 1.2,
    color: palette.base[300],
  },
  chartValue: {
    fontFamily: fontHeading,
    textTransform: 'uppercase',
    fontSize: '0.9rem',
    lineHeight: 1,
  },
  chartValueLarge: {
    fontFamily: fontHeading,
    textTransform: 'uppercase',
    fontSize: '1.15rem',
    lineHeight: 1,
  },
  // A reading called out on its own, such as a selected event's difference or dates.
  statValue: {
    fontFamily: fontHeading,
    textTransform: 'uppercase',
    fontSize: 'clamp(1.2rem, 0.8rem + 0.7vw, 1.65rem)',
    lineHeight: 1.15,
  },
  numberGhost: {
    fontFamily: fontHeading,
    fontSize: 'clamp(1.8rem, 1.4rem + 1vw, 2.2rem)',
    lineHeight: 1,
    letterSpacing: '0.04em',
    fontWeight: 400,
    textTransform: 'uppercase',
    color: palette.base[100],
  },
  numberArticle: {
    fontFamily: fontHeading,
    fontSize: 'clamp(0.95rem, 0.85rem + 0.3vw, 1.1rem)',
    lineHeight: 1,
    letterSpacing: '0.06em',
    fontWeight: 400,
    textTransform: 'uppercase',
    color: palette.brand.primaryGreen,
  },
  // Ordinal place in a ranking ("1st", "2nd"): numberArticle's size, kept lowercase so the
  // suffix reads as a word, not a code.
  numberRank: {
    fontFamily: fontHeading,
    textTransform: 'uppercase',
    fontSize: 'clamp(0.95rem, 0.85rem + 0.3vw, 1.1rem)',
    lineHeight: 1,
    letterSpacing: '0.04em',
    fontWeight: 400,
    color: palette.brand.primaryGreen,
  },
  // A scenario's overall score at the end of a ranking row: the number the row is about.
  numberScore: {
    fontFamily: fontHeading,
    textTransform: 'uppercase',
    fontSize: 'clamp(1.5rem, 1.2rem + 0.6vw, 1.9rem)',
    lineHeight: 1,
    letterSpacing: '0.02em',
    fontWeight: 400,
  },
  // A score card's takeaway: the scenario it titles, the lead sentence, and the
  // labelled points under it, with a looser leading than body2 for longer reading.
  takeawayScenario: {
    fontFamily: fontHeading,
    textTransform: 'uppercase',
    fontSize: 'clamp(1.625rem, 1.2rem + 0.8vw, 2rem)',
    lineHeight: 1.05,
    letterSpacing: '0.01em',
    fontWeight: 400,
  },
  takeawayLead: {
    fontFamily: fontBody,
    fontSize: 'clamp(1.1875rem, 1rem + 0.3vw, 1.3125rem)',
    lineHeight: 1.3,
    fontWeight: 600,
  },
  takeawayBody: {
    fontFamily: fontBody,
    fontSize: 'clamp(1.0625rem, 0.95rem + 0.2vw, 1.125rem)',
    lineHeight: 1.42,
    fontWeight: 400,
  },
  // A row's heading in a takeaway's table, set apart from its value.
  takeawayBodyStrong: {
    fontFamily: fontBody,
    fontSize: 'clamp(1.0625rem, 0.95rem + 0.2vw, 1.125rem)',
    lineHeight: 1.42,
    fontWeight: 600,
  },
  takeawayLabel: {
    fontFamily: fontBody,
    fontSize: 'clamp(0.9rem, 0.7rem + 0.16vw, 1.05rem)',
    lineHeight: 1.25,
    fontWeight: 700,
    color: palette.base[100],
  },
  numberTimeline: {
    fontFamily: fontHeading,
    fontSize: 'clamp(2.2rem, 4vw, 3rem)',
    lineHeight: 1,
    letterSpacing: '0.04em',
    fontWeight: 400,
    textTransform: 'uppercase',
    color: palette.brand.primaryGreen,
  },
  numberBadge: {
    fontFamily: fontHeading,
    fontSize: 'clamp(0.8rem, 0.72rem + 0.2vw, 0.9rem)',
    lineHeight: 1,
    letterSpacing: '0.08em',
    fontWeight: 400,
    textTransform: 'uppercase',
    color: palette.brand.primaryGreen,
  },
} as const
