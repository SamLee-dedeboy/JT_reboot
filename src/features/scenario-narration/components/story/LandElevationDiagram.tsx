import { Box, Typography } from '@mui/material'
import { chart, jtSpacing, map } from '@/theme'

const colors = chart.landElevation

/** The diagram's range, in feet relative to sea level. */
const top = 10
const bottom = -25
/** Where one band gives way to the next, in feet. */
const supratidalTop = 7.5
const tidalTop = 2.5
const tidalBottom = -2.5

const ticks = [10, 5, 0, -5, -10, -15, -20, -25]
const zones = [
  { label: 'Supra tidal', at: 6 },
  { label: 'Tidal', at: 0 },
  { label: 'Sub tidal', at: -9 },
]

/** Distance from the diagram's top edge, as a percentage of its height. */
const y = (feet: number) => `${((top - feet) / (top - bottom)) * 100}%`
const band = (from: number, to: number, background: string) => ({
  position: 'absolute' as const,
  left: 0,
  right: 0,
  top: y(from),
  height: `${((from - to) / (top - bottom)) * 100}%`,
  background,
})
const subsidence = map.scenarios.newGreenWatershedSubsidence
/** The subsidence map's shade from sea level down, its stops every five feet. */
const subsidenceShade = `linear-gradient(to bottom, ${[
  subsidence.elevation0,
  subsidence.elevationMinus5,
  subsidence.elevationMinus10,
  subsidence.elevationMinus15,
  subsidence.elevationMinus20,
  subsidence.elevationMinus25,
].join(', ')})`

/**
 * The elevation ramp's supratidal, tidal and subtidal bands, shared by the scale and the zone
 * column. Land below sea level darkens with the subsidence map's shade as it sinks.
 */
function ElevationBands() {
  return (
    <>
      <Box sx={band(supratidalTop, tidalTop, colors.supratidal)} />
      <Box sx={band(tidalTop, tidalBottom, colors.tidal)} />
      <Box sx={band(tidalBottom, bottom, colors.subsided)} />
      <Box sx={band(0, bottom, subsidenceShade)} />
    </>
  )
}

/**
 * Gives a column of positioned labels its width: the longest label, set invisibly in the flow.
 */
function ColumnSizer({ variant, text }: { variant: 'chartLabel' | 'columnHead'; text: string }) {
  return (
    <Typography
      variant={variant}
      aria-hidden
      sx={{ visibility: 'hidden', height: 0, overflow: 'hidden', whiteSpace: 'nowrap' }}
    >
      {text}
    </Typography>
  )
}

const positioned = (feet: number) => ({
  position: 'absolute' as const,
  top: y(feet),
  transform: 'translateY(-50%)',
  whiteSpace: 'nowrap' as const,
})

/**
 * New Green Watershed's land elevation key: Delta land from 10 feet above to 25 feet below sea
 * level, and the tidal zone each elevation falls in.
 */
export default function LandElevationDiagram() {
  return (
    <Box component="figure" sx={{ m: 0, maxWidth: 560 }}>
      <Typography variant="columnHead" component="figcaption" sx={{ color: 'common.white' }}>
        Land elevation
      </Typography>
      <Box
        role="img"
        aria-label="Land elevation from 10 feet above to 25 feet below sea level. Supratidal land sits about 2.5 to 7.5 feet above sea level, the tidal zone from 2.5 feet above to 2.5 feet below it, and subtidal land below that, down to deeply subsided islands 25 feet below sea level."
        sx={{
          display: 'grid',
          gridTemplateColumns: 'auto minmax(0, 1fr) 44px auto',
          columnGap: jtSpacing.component.sm,
          height: 260,
          mt: jtSpacing.component.lg,
          // Room for the labels that sit across the top and bottom lines.
          py: jtSpacing.gap.sm,
        }}
      >
        {/* Elevation ticks, with sea level named in place of zero */}
        <Box sx={{ gridColumn: 1, gridRow: 1, position: 'relative' }}>
          <ColumnSizer variant="chartLabel" text="Sea level" />
          {ticks.map((feet) => (
            <Typography
              key={feet}
              variant="chartLabel"
              sx={{ ...positioned(feet), right: 0, color: 'common.white' }}
            >
              {feet === 0 ? 'Sea level' : `${feet}′`}
            </Typography>
          ))}
        </Box>

        {/* The elevation scale, its 5-foot lines ending with it */}
        <Box sx={{ gridColumn: 2, gridRow: 1, position: 'relative' }}>
          <ElevationBands />
          {ticks
            .filter((feet) => feet !== 0)
            .map((feet) => (
              <Box
                key={feet}
                sx={{ ...band(feet, feet, 'none'), borderTop: 1, borderColor: colors.line }}
              />
            ))}
        </Box>

        {/* The zone column */}
        <Box
          sx={{
            gridColumn: 3,
            gridRow: 1,
            position: 'relative',
            border: 1,
            borderColor: colors.line,
            overflow: 'hidden',
          }}
        >
          <ElevationBands />
        </Box>

        {/* Sea level, dashed across the scale and the zone column */}
        <Box
          sx={{
            gridColumn: '2 / 4',
            gridRow: 1,
            position: 'relative',
            pointerEvents: 'none',
          }}
        >
          <Box
            sx={{
              ...band(0, 0, 'none'),
              borderTop: 2,
              borderTopStyle: 'dashed',
              borderColor: colors.line,
              transform: 'translateY(-50%)',
            }}
          />
        </Box>

        {/* Zone names */}
        <Box sx={{ gridColumn: 4, gridRow: 1, position: 'relative' }}>
          <ColumnSizer variant="columnHead" text={zones[0].label} />
          {zones.map((zone) => (
            <Typography
              key={zone.label}
              variant="columnHead"
              sx={{ ...positioned(zone.at), left: 0, color: 'common.white' }}
            >
              {zone.label}
            </Typography>
          ))}
        </Box>
      </Box>
    </Box>
  )
}
