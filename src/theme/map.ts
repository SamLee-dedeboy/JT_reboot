import { palette } from './palette'

export const map = {
  markers: {
    station: palette.accent.orange,
    selected: palette.accent.yellow,
    comparison: palette.brand.primaryBlue,
    stroke: palette.common.white,
  },
  waterways: {
    sacramento: palette.brand.primaryGreen,
    sanJoaquin: palette.accent.blue,
  },
  boundaries: {
    legalDelta: palette.base[50],
    watershedShade: {
      fill: palette.brand.base,
      outline: '#5a636c',
    },
    // The watershed's sub-region outlines: plain white, matching their names (map.labels), so they
    // read over the green forests, yellow meadows and blue floodplains drawn inside them.
    watershedRegion: palette.common.white,
    indigenousTerritory: palette.accent.yellow,
  },
  scenarios: {
    layerFadeDurationMs: 500,
    cartography: {
      feature: palette.base[100],
      mutedFeature: palette.base[500],
      highlight: palette.brand.primaryGreen,
      pattern: palette.common.white,
      outline: palette.base[50],
    },
    tieredOutflows: {
      rivers: palette.common.white,
      flowMarks: palette.common.white,
      // The marine salinity color as it renders at 85% over the hero basemap's water.
      oceanExtension: '#194165',
    },
    // Land below sea level, shaded base.800 that deepens as the land sinks; laid over the
    // Delta habitats, so subsided ground darkens whatever is restored on it.
    newGreenWatershedSubsidence: {
      elevation0: 'rgba(20,29,31,0)',
      elevationMinus5: 'rgba(20,29,31,0.15)',
      elevationMinus10: 'rgba(20,29,31,0.3)',
      elevationMinus15: 'rgba(20,29,31,0.45)',
      elevationMinus20: 'rgba(20,29,31,0.6)',
      elevationMinus25: 'rgba(20,29,31,0.75)',
    },
    // Bolster and Fortify's three interventions, one hue each so the map and its chips match;
    // a selected one still turns cartography.highlight.
    bolsterAndFortify: {
      gates: palette.accent.orange,
      levees: palette.accent.yellow,
      corridor: palette.accent.blue,
    },
    // Each Delta habitat takes the elevation ramp's color for the land it restores.
    newGreenWatershedHabitats: {
      transitional: palette.elevation.upland,
      tidal: palette.elevation.tidal,
      soil: palette.elevation.subsided,
      // Fish passage runs warm against the teal ramp so the channels read over every habitat.
      riparian: palette.accent.orange,
    },
  },
  salinityAnimation: {
    frameIntervalMs: 300,
    fresh: '#7ed2e1',
    oligohalineLow: '#69b6ca',
    oligohalineHigh: '#559ab4',
    mesohaline: '#407e9d',
    polyhaline: '#2c6287',
    euhaline: '#174670',
  },
  labels: {
    text: palette.common.white,
    muted: palette.base[100],
    halo: palette.base[900],
  },
  background: palette.base[900],
  overlay: palette.translucent[800],
} as const
