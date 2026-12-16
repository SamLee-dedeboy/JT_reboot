import { createTheme } from '@mui/material/styles'
import { chart } from './chart'
import { coDesign } from './coDesign'
import { components } from './components'
import { map } from './map'
import { palette } from './palette'
import { jtSpacing } from './spacing'
import { typography } from './typography'

export const numbering = {
  color: { primary: palette.brand.primaryGreen, ghost: palette.base[100] },
  grid: { inlineTemplate: '1.85rem minmax(0, 1fr)', inlineGap: '0.65rem' },
  badge: {
    size: '1.9rem',
    border: `1px solid ${palette.translucent.primaryGreen}`,
    radius: '999px',
  },
  article: { width: { xs: 'auto', sm: '2.4rem' } },
  rank: { width: { xs: '2.25rem', sm: '2.75rem' } },
} as const

export const highlighter = {
  defaultColor: palette.translucent.primaryGreen,
  accentBlueBalanced: palette.translucent.accentBlueBalanced,
  accentBlueVibrant: palette.translucent.accentBlueVibrant,
  vibrancy: { subtle: 0.18, balanced: 0.32, vibrant: 0.52 },
} as const

/**
 * Shadows for white text set over a map or photo: a tight dark edge keeps the letterforms
 * crisp on bright patches, and a wide soft halo darkens the ground behind them.
 */
export const textOverImage = {
  /** Display titles. */
  title: [
    `0 1px 2px ${palette.translucent.textShadowStrong}`,
    `0 2px 12px ${palette.translucent.textShadow}`,
    `0 0 36px ${palette.translucent.textShadow}`,
  ].join(', '),
  /** Body copy and captions. */
  body: [
    `0 1px 2px ${palette.translucent.textShadowStrong}`,
    `0 1px 10px ${palette.translucent.textShadow}`,
  ].join(', '),
} as const

const navigationBarHeight = { xs: 72, md: 76 } as const
const sectionTabsHeight = 56
const railWidth = 220

export const navigation = {
  /** Navbar height in px; also where sticky elements below the navbar pin. */
  barHeight: navigationBarHeight,
  /** A length less the navbar, per breakpoint, e.g. a viewport-filling panel under it. */
  belowBar: (length: string) => ({
    xs: `calc(${length} - ${navigationBarHeight.xs}px)`,
    md: `calc(${length} - ${navigationBarHeight.md}px)`,
  }),
  /**
   * Height in px of the section tabs that stand in for a sticky section rail from sm to lg.
   * Phones (xs) have no tabs: the sections simply scroll.
   */
  sectionTabsHeight,
  /** Height in px of a page's own sticky section bar (SectionBar), borders included. */
  sectionBarHeight: 46,
  /** Where a section lands below the navbar and the section tabs (its scroll-margin-top). */
  belowSectionTabs: {
    xs: navigationBarHeight.xs,
    sm: navigationBarHeight.xs + sectionTabsHeight,
    md: navigationBarHeight.md + sectionTabsHeight,
  },
  /**
   * The story pages' bottom dock below lg, which stands in for their rail and tabs: its
   * height and its inset from the screen's edges, in px. `clearance` is the room a page
   * leaves under its last content so the dock never covers it.
   */
  bottomDock: { height: 64, inset: 12, clearance: 64 + 2 * 12 },
  /** Where an in-page "On this page" rail pins: below the navbar and a sticky tab bar. */
  pageRailTop: 148,
  /**
   * Where a scenario story's sticky header ends from lg up, in px: the navbar and the
   * scenario tabs, and below xl the section bar under them. The story map pins here and a
   * chapter lands here.
   */
  storyHeaderBottom: { lg: 164, xl: 110 },
  /**
   * The section rail's width in px from lg up, for the rails that sit in a column beside
   * page content. NavRail sizes itself with it; `railColumn` is the same width as a grid
   * track, for a page's grid (or RailGrid) to hold the rail, or to line content up with it.
   */
  railWidth,
  railColumn: `${railWidth}px`,
  desktopButtonMinWidth: 140,
  activeBorder: `1px solid ${palette.translucent.primaryGreen}`,
  activeBackground: palette.translucent.primaryGreen,
  menuPanelBackground: palette.base[800],
  drawerPanelBackground: palette.base[900],
  panelBorder: `1px solid ${palette.translucent.primaryGreen}`,
  panelRadius: '8px',
  /** A grouped dropdown (headed sections, captions, nested shortcuts) needs a wider panel. */
  groupedPanelWidth: { min: 400, max: 500 },
  dropdownShadow: `0 20px 48px ${palette.translucent.cardShadow}`,
  /** The mobile menu's layer: just under the navbar, which the theme pins at 99 (MuiAppBar). */
  mobileMenuZIndex: 98,
  drawerShadow: `-18px 0 46px ${palette.translucent.blackShadow}`,
  spacing: {
    menuItemInline: 1.75,
    menuItemBlock: 1.2,
    mobileButtonInline: 1.5,
    mobileButtonBlock: 1.25,
    subItemInline: 1.25,
    subItemBlock: 1,
    /** How far a nested shortcut sits in from the page it belongs to. */
    nestedIndent: 1.75,
  },
} as const

// Scenario performance and ranking charts (/scenarios/ranking). Heights and widths are px
// numbers because the link lines are SVG drawn from them; grid tracks are CSS strings.
const rankWidth = numbering.rank.width
const linkWidth = 64
export const ranking = {
  /** A scenario row; the link lines land on its vertical center. */
  rowHeight: 58,
  /** A team row inside an expanded scenario, and the −5…+5 track it draws on. */
  trackHeight: 34,
  /** One criterion's priority buttons; also their minimum touch target. */
  controlHeight: 44,
  /** Helper/legend row beneath the weighted-ranking column headings. */
  weightedSubheadHeight: 44,
  priorityButton: { minWidth: 48, height: 34, compactHeight: 28, radius: 999 },
  /** Pill-shaped controls (the place menu): inset in spacing units, and radius. */
  setToggle: { inset: 0.5, radius: 999 },
  /** Compact controls in the breakout table; the outer tray adds its inset around them. */
  breakoutControl: { minHeight: 38, inset: 0.25 },
  /** By scenario / By criterion choices in the hero. */
  viewCard: { columns: 'repeat(2, minmax(0, 360px))' },
  /**
   * Numbered heads-up points before the weighting tool: the numeral column, and from sm to
   * md each point's title and body side by side.
   */
  headsUp: {
    columns: { xs: '2rem minmax(0, 1fr)', sm: '3rem minmax(0, 1fr)', md: '56px minmax(0, 1fr)' },
    titleBody: { sm: '11.25rem minmax(0, 1fr)', md: 'minmax(0, 1fr)' },
  },
  /** The six criteria named in the By scenario intro: the key's columns, and the md split. */
  criteriaKey: {
    columns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))', md: '1fr' },
    layout: { md: 'minmax(0, 7fr) minmax(0, 5fr)' },
  },
  /** The −5…+5 strip that previews the score scale before the charts. */
  scaleStrip: { height: 10, tickOverhang: 4, fillOpacity: { edge: 0.6, center: 0.12 } },
  /** How far a scenario moved against equal weights (▲2 / ▼2), in the weighted ranking. */
  moveChip: { minWidth: 32, height: 22 },
  /** The priorities bottom sheet on phones: its top corners and its tallest share of the screen. */
  prioritySheet: { radius: 16, maxHeight: '88dvh', handle: { width: 40, height: 4 } },
  /** The phone's floating "Set your priorities" pill, pinned over the ranking's foot. */
  priorityTrigger: { radius: 999, elevation: 8 },
  bar: { height: 16 },
  /** A criterion's score inside an expanded scenario: a dot on a hairline stem from zero. */
  dot: { size: 12, stemWidth: 2, stemOpacity: 0.55, rowHeight: 22 },
  /**
   * A scenario's own row in the overall ranking (the weighted chart keeps rowHeight): tall
   * enough for a name on two lines, so every row is the same height.
   */
  overallRowHeight: 60,
  /** A criterion's row inside an opened scenario: room for a two-line name. */
  breakdownRowHeight: 40,
  /** The breakout table's least row heights on the site (px): a score, and a measure under it. */
  breakoutRow: { score: 52, entity: 38 },
  /** Below md the breakout table shows one scenario: its column, beside the metric names. */
  singleColumn: { xs: '5.75rem', sm: '10rem' },
  /** …and the width a detail's bar takes there, reaching into the names' column. */
  singleBarColumn: { xs: '8rem', sm: '10.5rem' },
  /** The criterion's score tile at the head of the one-scenario card (px). */
  singleScore: { width: 72 },
  /** The scenario stepper's dots below md (px): the tap area, a dot, and the current one. */
  scenarioDots: { hit: 28, dot: 8, current: 22 },
  /** The pill after New Green Watershed's name that opens its restoration levels (px). */
  levelsPill: { height: 24 },
  /** The 25% and 100% wetland columns: never so narrow that −$212M is cut off (px). */
  levelColumnMin: 96,
  /** While Economy's whole-dollar rows are open: the columns that hold them, and the rest (px). */
  wholeDollarColumns: { money: 116, other: 88 },
  /**
   * Vertical guides at every whole point: zero strongest, the ±5 edges plain, and the
   * points between dotted and faint, so the row dividers still read as the structure.
   */
  zeroLine: { width: 2, style: 'solid', color: palette.base[300] },
  /** A bar in the breakout table (blue, orange or grey), softened so it sits behind its number. */
  barOpacity: 0.7,
  /** The map view's region table: the width of its region-name column. */
  mapRegionLabel: 190,
  /** The map view's row of maps, when the region table sits beneath it. */
  mapMinHeight: 300,
  /**
   * The info cards (explainers): a text card, and one led by a map. A score's card has
   * its score block, and its takeaway's label column, sized here too.
   */
  explainer: {
    width: 600,
    cell: 520,
    wide: 720,
    mapHeight: 460,
    scoreBlock: { xs: 68, sm: 88 },
    takeawayLabel: 112,
  },
  gridLine: { width: 1, style: 'solid', color: 'border.subtle' },
  gridLineMinor: { width: 1, style: 'dotted', color: 'translucent.100' },
  teamIconSize: 18,
  legend: { swatchWidth: 28, swatchHeight: 6 },
  links: {
    width: linkWidth,
    /** Where the line leaves its row and where it reaches the other, as a share of width. */
    bend: [0.3, 0.7],
    strokeWidth: { resting: 1.5, moved: 2.5 },
    opacity: { resting: 0.35, moved: 1 },
    color: palette.base[50],
  },
  motion: { rerankSeconds: 0.25, expandMs: 180 },
  columns: {
    /** The six priority groups: one column, two side by side above the ranking on sm. */
    priorities: {
      xs: 'minmax(0, 1fr)',
      sm: 'repeat(2, minmax(0, 1fr))',
      md: 'minmax(0, 1fr)',
    },
    /** Priorities beside the ranking from md; above it on phones (sm) or in a sheet (xs). */
    layout: { xs: '1fr', md: '280px minmax(0, 1fr)', lg: '330px minmax(0, 1fr)' },
    /**
     * Rank · scenario · bar · score · chevron. Below md the name column is fixed and names
     * wrap to two lines, so every bar starts at the same x; an opened scenario's criteria
     * use the same tracks, so their dots sit on the scenario bar's scale.
     */
    overall: {
      xs: `1.75rem 6.5rem minmax(0, 1fr) 2rem 1rem`,
      sm: `${rankWidth.sm} 9.5rem minmax(0, 1fr) 3rem 1.25rem`,
      md: `${rankWidth.sm} 300px minmax(220px, 1fr) 72px 24px`,
      // From xl the labels set larger; 340px keeps "Water Quality & Regulation" on one line.
      xl: `${rankWidth.sm} 340px minmax(260px, 1fr) 72px 24px`,
    },
    /**
     * Your ranking: rank (with its move chip under it on xs) · scenario · bar · score; from
     * sm a move column before the score; from lg the link lines show the move instead.
     */
    current: {
      xs: `2.25rem 6.5rem minmax(0, 1fr) 2rem`,
      sm: `${rankWidth.sm} 9.5rem minmax(0, 1fr) 3rem 3rem`,
      lg: `${rankWidth.sm} minmax(190px, 220px) minmax(50px, 1fr) 56px`,
    },
    linked: {
      xs: 'minmax(0, 1fr)',
      lg: `minmax(0, 1fr) ${linkWidth}px minmax(210px, 250px)`,
    },
    equal: `${rankWidth.sm} minmax(0, 1fr)`,
    /** The phone sheet's top three: rank · scenario · move · score, one track for every row. */
    topThree: `2.25rem minmax(0, 1fr) 2.5rem 2rem`,
  },
  /**
   * The public vote: a jar of fresh water (ten parts) poured into one tank per scenario. Water
   * and glass are the salinity teal; controls are the brand green. In the results, green water
   * is the most: the leading future, and the places it won on the map. Sizes are px.
   */
  vote: {
    /**
     * The jar panel and the ballot cards. Below lg the panel spans the top, laid out in a row
     * from sm; from lg it stands in its own column beside the cards and stays in view.
     */
    layout: {
      xs: 'minmax(0, 1fr)',
      lg: '320px minmax(0, 1fr)',
      xl: '340px minmax(0, 1fr)',
      xxl: '380px minmax(0, 1fr)',
    },
    /** Six cards in even rows at every size: 1, 2, 3, then 2 beside the panel, then 3. */
    cardColumns: {
      xs: 'minmax(0, 1fr)',
      sm: 'repeat(2, minmax(0, 1fr))',
      md: 'repeat(3, minmax(0, 1fr))',
      lg: 'repeat(2, minmax(0, 1fr))',
      xl: 'repeat(3, minmax(0, 1fr))',
    },
    /** The sent panel's columns while it spans the top (sm to lg): your split, then everyone's. */
    sentColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: 'minmax(0, 1fr)' },
    checkIcon: 28,
    /** The jar's controls beside it, when the panel spans the top: kept to a readable width. */
    controlsMaxWidth: 440,
    /** The story photo across the top of a ballot card. */
    imageRatio: '4 / 3',
    /** Lines of room every summary keeps, so the story links across a row line up. */
    summaryLines: 3,
    jar: { width: 180, height: 220, radius: '24px 24px 36px 36px' },
    neck: { width: 96, height: 20, radius: '6px 6px 0 0' },
    tank: { height: 112, radius: '4px 4px 16px 16px' },
    /** Above this share of a tank, your pour's label hangs under its line instead of over it. */
    markerLabelFlip: 0.6,
    glass: 'rgba(119,214,215,0.5)',
    glassWidth: 2,
    /** The ripple on a water surface. */
    waveHeight: 10,
    /** Your pour, drawn over the public water after voting. */
    marker: { width: 2, style: 'dashed' },
    /** A row of "How you split your jar". */
    splitBar: { height: 6, radius: 3 },
    /** The results key's water swatch and dashed-line sample. */
    legend: { swatchWidth: 18, swatchHeight: 12, lineWidth: 22 },
    stepButton: { height: 44 },
    /** The comment box opens at this many lines; the zipcode field is as wide as it needs. */
    details: { commentRows: 3, zipcodeWidth: 130 },
    /**
     * After voting: the six tanks in a row over a full-width map. The visitor's vote and the
     * comments share the column beside them from lg, the comments taking the height left over.
     */
    results: {
      areas: {
        xs: '"summary" "results" "comments"',
        lg: '"summary results" "comments results"',
      },
      rows: { lg: 'auto minmax(320px, 1fr)' },
      tileColumns: {
        xs: 'repeat(2, minmax(0, 1fr))',
        sm: 'repeat(3, minmax(0, 1fr))',
        md: 'repeat(6, minmax(0, 1fr))',
      },
      tankHeight: 64,
      /** Wide enough for the picked tile's outline to show beside the green one. */
      tileBorder: 2,
    },
    places: {
      mapHeight: { xs: 420, sm: 520, lg: 600, xl: 640 },
      /**
       * A place's circle: its width, from few voters to the most, and the icon over its count.
       * Circles whose middles would be closer than `merge` are drawn as one.
       */
      circle: {
        wide: { min: 44, max: 64, icon: 15, gap: 4, merge: 42 },
        phone: { min: 36, max: 42, icon: 12, gap: 2, merge: 32 },
      },
      /** The circle and the icon in the key under the map. */
      keyCircle: 16,
      /**
       * The list: over the map's left side on windows this wide, ending above Mapbox's logo;
       * under the map below that, in two columns where they fit.
       */
      list: { overFrom: 1400, inset: 16, width: 336, logoClearance: 32, twoColumnsFrom: 560 },
      /** Labels keep off the zoom buttons. */
      zoomButtons: { width: 52, height: 80 },
      /** A label's distance from its circle, its padding, and the room per line and character. */
      label: { gap: 8, paddingX: 12, paddingY: 8, line: 18, character: 7.5 },
      /** Comments shown before "Show all" below lg; from lg the whole list scrolls. */
      commentsFirst: 5,
    },
    motion: { drainSeconds: 0.45, riseSeconds: 0.6 },
  },
} as const

// The salinity explorer's controls. Height grows with controlValue's type; inset and
// fieldInline are spacing multipliers; the bases are a control's starting width in a row.
export const explorerControl = {
  height: 'clamp(34px, 1.25rem + 1vw, 40px)',
  labelHeight: 24,
  headerHeight: 36,
  inset: 0.25,
  fieldInline: 1.25,
  fieldBasis: '10.5rem',
  regionBasis: '8rem',
  scaleBasis: '19rem',
  compactScaleBasis: '8rem',
  chipHeight: 28,
  fieldRadius: '6px',
  pillRadius: 999,
  iconSize: 18,
  dotSize: 8,
} as const

export const logoWordmark = {
  desktopMinWidth: 220,
  containerLineHeight: 1.05,
  fontSize: {
    mobile: 'clamp(1.05rem, 4vw, 1.2rem)',
    tablet: 'clamp(1.1rem, 2.4vw, 1.25rem)',
    desktop: { md: 'clamp(0.9rem, 1.2vw, 1.05rem)', lg: 'clamp(1.35rem, 1.35vw, 1.5rem)' },
  },
  footerFontSize: 'clamp(1.05rem, 1.4vw, 1.35rem)',
} as const

const theme = createTheme({
  cssVariables: true,
  colorSchemes: { light: false, dark: true },
  // MUI defaults, plus xxl for 1080p-and-up monitors.
  breakpoints: { values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536, xxl: 1920 } },
  palette: {
    mode: 'dark',
    ...palette,
    secondary: {
      main: palette.brand.primaryBlue,
      dark: '#2f6f85',
      light: '#8bc4d4',
      contrastText: palette.common.white,
    },
    primary: {
      main: palette.brand.primaryGreen,
      light: '#b9ec9a',
      contrastText: palette.common.black,
    },
    background: { default: palette.brand.base, paper: palette.base[200] },
    text: { primary: palette.common.white },
    info: { main: palette.brand.primaryBlue },
    success: { main: palette.brand.primaryGreen },
    divider: palette.base[400],
  },
  shape: { borderRadius: 3 },
  typography,
  components,
  jtSpacing,
  numbering,
  highlighter,
  navigation,
  logoWordmark,
  map,
  chart,
  coDesign,
  ranking,
  explorerControl,
})

export default theme
