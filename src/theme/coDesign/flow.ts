// Co-design dashboard: flow ("Listening") view tokens
// (src/features/co-design/views/flow). Built from the site palette; literal
// values belong only to data-only palettes.
import { palette } from '../palette'

export const flow = {
  // View surface behind the interview flow and the combinations panel.
  surface: palette.brand.base,
  text: palette.common.white,
  loading: {
    text: palette.base[50],
    track: palette.border.subtle,
    indicator: palette.brand.primaryGreen,
    size: '2.5rem',
    thickness: 3,
  },
  // "Shared Values and Concerns": a card floating over the flow's top-right
  // corner (inset in MUI spacing), widths in px per breakpoint.
  controlPanel: {
    width: { lg: 352, xl: 448 },
    inset: 2.5,
    outline: `1px solid ${palette.border.default}`,
    background: palette.base[700],
    shadow: `0 8px 24px ${palette.translucent.cardShadow}`,
    radius: '6px',
    handle: palette.base[200],
    // Combination rows scroll past this height.
    rowsMaxHeight: '40vh',
  },
  // Space between the five question columns, where the sankey bands run (MUI
  // spacing multipliers per breakpoint).
  columnGap: { lg: 10, xl: 12 },
  sectionHeader: {
    background: palette.brand.primaryGreen,
    text: palette.common.black,
    shadow: `0 0 1px ${palette.translucent.blackShadow}`,
    // Every band takes the height of the longest question; InterviewFlow measures
    // it into this custom property.
    heightVar: '--co-design-question-height',
  },
  columnHeader: {
    text: palette.common.white,
    shadow: `0 0 1px ${palette.translucent.blackShadow}`,
    radius: '4px',
  },
  hiddenSectionToggle: {
    size: '1.5rem',
    hoverBackground: palette.base[300],
  },
  block: {
    // Blocks fill their column; the gap between columns is `columnGap`.
    width: '100%',
    background: palette.surfaceStrong,
    text: palette.common.white,
    // "people" after the count; the number itself is `text`.
    count: palette.base[100],
    outline: `1px solid ${palette.border.strong}`,
    // Chosen blocks take the site's selection green.
    clickedOutline: `3px solid ${palette.brand.primaryGreen}`,
    clickedShadow: `0 0 0 6px ${palette.translucent.primaryGreen}`,
    clickedText: palette.brand.primaryGreen,
    focusOutline: `2px solid ${palette.accent.blue}`,
    radius: '4px',
    iconHoverBackground: palette.base[300],
  },
  // d3 sankey paths between blocks (fill comes from combinationPalette).
  path: { opacity: 0.7 },
  combinations: {
    subtitle: palette.brand.primaryGreen,
    optionLabel: palette.base[200],
    optionLabelActive: palette.common.white,
    connector: `2px dotted ${palette.base[200]}`,
    circleFill: palette.common.white,
    circleStrokeSelected: palette.base[600],
    circleStrokeUnselected: palette.base[100],
    rowHoverShadow: `0 4px 6px -1px ${palette.translucent.cardShadow}, 0 2px 4px -2px ${palette.translucent.cardShadow}`,
    rowHighlightOutline: `1px solid ${palette.common.black}`,
    rowFocusOutline: `2px solid ${palette.common.white}`,
    count: palette.common.white,
  },
  helpPopover: {
    background: palette.base[800],
    text: palette.common.white,
    border: `1px solid ${palette.border.strong}`,
    shadow: `0 4px 12px ${palette.translucent.cardShadow}`,
    radius: '8px',
    close: palette.base[100],
    closeHover: palette.common.white,
    swatchFill: palette.common.white,
    swatchBorderSelected: palette.base[300],
    swatchBorderUnselected: palette.base[100],
    swatchSize: '1.1rem',
  },
  // Data-only: categorical hues for strategy combinations (sankey bands and
  // combination rows). Combinations on screen get one each, largest group first.
  // Slots 1–8 are one muted family (OKLCH L 0.60–0.70, C 0.10–0.12) in an order
  // checked for color-blind and normal-vision separation of neighbours on the
  // view surface; slots 9–17 are paler tints of the same hues plus a slate blue,
  // for the rare selection that shows more than eight groups at once.
  combinationPalette: [
    '#d2736c',
    '#33a6a0',
    '#bf9840',
    '#916cb9',
    '#6faa62',
    '#b4608a',
    '#428cc7',
    '#bd7138',
    '#c8b3e3',
    '#92bde2',
    '#e8ada7',
    '#dbc18c',
    '#dfa3bf',
    '#8cccc7',
    '#e1ae8d',
    '#abd1a3',
    '#556892',
  ],
} as const
