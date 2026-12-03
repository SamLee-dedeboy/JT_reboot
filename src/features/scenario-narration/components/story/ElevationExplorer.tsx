import { Box, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import type { ScenarioChapter } from '@/content/scenarios'
import { chart, jtSpacing, map } from '@/theme'
import { assetUrl } from '@/utils/baseUrl'

type Highlight = NonNullable<ScenarioChapter['highlights']>[number]

const colors = chart.landElevation
const subsidence = map.scenarios.newGreenWatershedSubsidence
/** The subsidence map's shade, deepening down the subsided band. */
const subsidenceShade = `linear-gradient(to bottom, ${[
  subsidence.elevation0,
  subsidence.elevationMinus5,
  subsidence.elevationMinus10,
  subsidence.elevationMinus15,
  subsidence.elevationMinus20,
  subsidence.elevationMinus25,
].join(', ')})`

/**
 * The elevation bands, top to bottom, each a grid row: the habitat restored at that elevation
 * sits beside its band. Ticks are placed within their band's row (0 = its top, 1 = its bottom),
 * so a band that grows with its row keeps them in order.
 */
const bands = [
  { key: 'above', ticks: [{ at: 0, label: '10′' }], minHeight: 40 },
  {
    key: 'supratidal',
    habitat: 'transitional',
    kicker: 'Supra tidal · higher ground',
    background: colors.supratidal,
    accent: colors.supratidal,
    ticks: [{ at: 0.5, label: '5′' }],
    minHeight: 120,
  },
  {
    key: 'tidal',
    habitat: 'tidal',
    kicker: 'Tidal · near sea level',
    background: colors.tidal,
    accent: colors.tidal,
    seaLevel: true,
    ticks: [{ at: 0.5, label: 'Sea level' }],
    minHeight: 120,
  },
  {
    key: 'subtidal',
    habitat: 'soil',
    kicker: 'Sub tidal · subsided islands',
    background: `${subsidenceShade}, ${colors.subsided}`,
    accent: colors.subsided,
    ticks: [
      { at: 2.5 / 22.5, label: '−5′' },
      { at: 7.5 / 22.5, label: '−10′' },
      { at: 12.5 / 22.5, label: '−15′' },
      { at: 17.5 / 22.5, label: '−20′' },
      { at: 1, label: '−25′' },
    ],
    minHeight: 360,
  },
] as const

/** The band column once it carries photos: a fair share of the row, within bounds. */
const photoBandWidth = 'clamp(6rem, 24%, 13rem)'
/** Strength of the band's own color over its photo. */
const photoTint = 0.2
/** A band of the zone's color where one photo meets the next, marking the zone boundary. */
const seamWidth = 6

/** How bright the other photos stay while one habitat is on the map. */
const dimmedBrightness = 0.45

/** Kickers for highlights that sit below the bands rather than beside one. */
const offBandKickers: Record<string, string> = { riparian: 'Along the rivers' }

/**
 * New Green Watershed's design approach from sm up: the land elevation scale with each Delta
 * habitat beside the band of land it restores, so the diagram and the map toggles read as one.
 */
export default function ElevationExplorer({
  highlights,
  renderHighlight,
  selectedHabitatType = null,
}: {
  highlights: Highlight[]
  renderHighlight: (highlight: Highlight, kicker?: string) => ReactNode
  /** The habitat shown on the map; the other bands' photos dim so its own stands out. */
  selectedHabitatType?: string | null
}) {
  const banded = new Set<string>(bands.flatMap((band) => ('habitat' in band ? [band.habitat] : [])))
  const offBand = highlights.filter(
    (highlight) => !highlight.mapHabitatType || !banded.has(highlight.mapHabitatType),
  )
  // A banded habitat's photo fills its band, so the scale doubles as the picture of each zone
  const hasPhotos = highlights.some(
    (highlight) =>
      highlight.photo != null &&
      highlight.mapHabitatType != null &&
      banded.has(highlight.mapHabitatType),
  )

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `auto ${hasPhotos ? photoBandWidth : '40px'} minmax(0, 1fr)`,
        gridTemplateRows: bands.map((band) => `minmax(${band.minHeight}px, auto)`).join(' '),
        columnGap: jtSpacing.component.md,
        mt: jtSpacing.component.md,
      }}
    >
      {bands.map((band, row) => {
        const highlight =
          'habitat' in band
            ? highlights.find((item) => item.mapHabitatType === band.habitat)
            : undefined
        const first = row === 0
        const last = row === bands.length - 1
        const photo = highlight?.photo
        const dimmed =
          selectedHabitatType != null && 'habitat' in band && band.habitat !== selectedHabitatType
        const above = bands[row - 1]
        const photoAbove =
          above != null &&
          'habitat' in above &&
          highlights.some((item) => item.mapHabitatType === above.habitat && item.photo != null)

        return [
          // Ticks for this band
          <Box
            key={`${band.key}-ticks`}
            aria-hidden="true"
            sx={{ gridColumn: 1, gridRow: row + 1, position: 'relative' }}
          >
            {band.ticks.map((tick) => (
              <Typography
                key={tick.label}
                variant="chartLabel"
                sx={{
                  position: 'absolute',
                  right: 0,
                  top: `${tick.at * 100}%`,
                  transform: 'translateY(-50%)',
                  whiteSpace: 'nowrap',
                  color: 'common.white',
                }}
              >
                {tick.label}
              </Typography>
            ))}
            {/* The widest label, invisibly, so the column fits it. */}
            <Typography
              variant="chartLabel"
              sx={{ visibility: 'hidden', height: 0, overflow: 'hidden', whiteSpace: 'nowrap' }}
            >
              Sea level
            </Typography>
          </Box>,
          // The band itself
          <Box
            key={`${band.key}-band`}
            aria-hidden={photo ? undefined : 'true'}
            sx={{
              gridColumn: 2,
              gridRow: row + 1,
              position: 'relative',
              overflow: 'hidden',
              background: 'background' in band ? band.background : 'none',
              borderInline: 1,
              borderTop: first ? 1 : 0,
              borderBottom: last ? 1 : 0,
              borderColor: colors.line,
              // The zone's color as an edge, so the photo still reads as its band
              ...(photo && 'accent' in band && { borderLeft: 6, borderLeftColor: band.accent }),
              // Where it meets the photo above, a seam in its own zone color marks the boundary
              ...(photo &&
                photoAbove &&
                'accent' in band && { borderTop: seamWidth, borderTopColor: band.accent }),
            }}
          >
            {photo && (
              <>
                <Box
                  component="img"
                  src={assetUrl(photo.image)}
                  alt={photo.alt}
                  title={photo.credit ? `Photo: ${photo.credit}` : undefined}
                  loading="lazy"
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    width: 1,
                    height: 1,
                    objectFit: 'cover',
                    display: 'block',
                    filter: dimmed ? `brightness(${dimmedBrightness})` : 'none',
                    transition: 'filter 240ms ease',
                    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                  }}
                />
                <Box
                  aria-hidden="true"
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    background: 'background' in band ? band.background : 'none',
                    opacity: photoTint,
                  }}
                />
              </>
            )}
            {'seaLevel' in band && (
              <Box
                aria-hidden="true"
                sx={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: '50%',
                  borderTop: 2,
                  borderTopStyle: 'dashed',
                  borderColor: colors.line,
                  transform: 'translateY(-50%)',
                }}
              />
            )}
          </Box>,
          // The habitat restored at this elevation
          highlight && 'kicker' in band && (
            <Box
              key={`${band.key}-habitat`}
              sx={{
                gridColumn: 3,
                gridRow: row + 1,
                alignSelf: last ? 'start' : 'center',
              }}
            >
              {renderHighlight(highlight, band.kicker)}
            </Box>
          ),
        ]
      })}

      {/* Habitats with no band of their own, such as fish passage along the rivers */}
      {offBand.map((highlight, index) => (
        <Box
          key={highlight.title}
          sx={{ gridColumn: 3, gridRow: bands.length + index + 1, mt: jtSpacing.component.md }}
        >
          {renderHighlight(
            highlight,
            highlight.mapHabitatType ? offBandKickers[highlight.mapHabitatType] : undefined,
          )}
        </Box>
      ))}
    </Box>
  )
}
