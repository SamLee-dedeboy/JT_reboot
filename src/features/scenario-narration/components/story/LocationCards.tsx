import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { Box, ButtonBase, Collapse, Stack, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { useId, useState, type ReactNode } from 'react'
import type { ScenarioChapter } from '@/content/scenarios'
import { jtSpacing, map } from '@/theme'
import { assetUrl } from '@/utils/baseUrl'

type Highlight = NonNullable<ScenarioChapter['highlights']>[number]

/**
 * One place, opening on its photo: the place's name set large over the photo, with what the
 * scenario does there above it, then its summary and the rest a click away.
 */
function LocationBanner({
  highlight,
  renderText,
  mapToggle,
}: {
  highlight: Highlight
  renderText: (text: string) => ReactNode
  /** The place's "Show on map" toggle, when the map draws it. */
  mapToggle?: ReactNode
}) {
  const [expanded, setExpanded] = useState(false)
  const detailsId = useId()
  // "Suisun Marsh: Redirecting tidal energy" names the place, then what happens there
  const [place, ...rest] = highlight.title.split(':')
  const approach = rest.join(':').trim()
  const { photo } = highlight

  return (
    <Box component="article" sx={{ minWidth: 0 }}>
      {/* Styled like the story's section banners: the photo fades into the page at both ends */}
      <Box
        component="figure"
        sx={{
          position: 'relative',
          m: 0,
          minHeight: { xs: 360, sm: 500, md: 600 },
          // On a phone the photo runs to the screen's edges, past the text's gutter
          mx: { xs: -jtSpacing.component.md, sm: 0 },
          display: 'flex',
          alignItems: 'flex-end',
          overflow: 'hidden',
          bgcolor: 'base.800',
        }}
      >
        {photo && (
          <Box
            component="img"
            src={assetUrl(photo.image)}
            alt={photo.alt}
            loading="lazy"
            sx={{
              position: 'absolute',
              inset: 0,
              width: 1,
              height: 1,
              objectFit: 'cover',
              display: 'block',
            }}
          />
        )}
        <Box
          aria-hidden="true"
          sx={(theme) => {
            // A short fade at the top, a longer one at the bottom that keeps the name readable
            const page = theme.palette.base[800]
            const clear = alpha(page, 0)
            return {
              position: 'absolute',
              inset: 0,
              background: [
                `linear-gradient(to bottom, ${page} 0%, ${clear} 18%)`,
                `linear-gradient(to top, ${page} 0%, ${alpha(page, 0.75)} 16%, ${clear} 32%)`,
              ].join(', '),
            }
          }}
        />
        <Box
          component="figcaption"
          sx={{
            position: 'relative',
            flex: 1,
            minWidth: 0,
            // On a phone the name keeps to the text's gutter
            px: { xs: jtSpacing.component.md, sm: jtSpacing.component.lg },
            pt: jtSpacing.section.md,
            pb: jtSpacing.component.xl,
          }}
        >
          {approach && (
            // In the color the map draws the places in
            <Typography
              variant="eyebrow"
              component="p"
              sx={{ color: map.scenarios.newGreenWatershedHabitats.tidal }}
            >
              {approach}
            </Typography>
          )}
          <Typography variant="h3" component="h4" sx={{ color: 'common.white' }}>
            {place}
          </Typography>
        </Box>
      </Box>

      <Stack spacing={jtSpacing.gap.md} sx={{ mt: jtSpacing.component.sm }}>
        {mapToggle}
        <Typography variant="body1" sx={{ color: 'base.50' }}>
          {renderText(highlight.summary)}
        </Typography>

        {highlight.paragraphs.length > 0 && (
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Stack id={detailsId} spacing={jtSpacing.gap.md}>
              {highlight.paragraphs.map((paragraph) => (
                <Typography variant="body1" key={paragraph} sx={{ color: 'base.100' }}>
                  {renderText(paragraph)}
                </Typography>
              ))}
            </Stack>
          </Collapse>
        )}

        {highlight.paragraphs.length > 0 && (
          <ButtonBase
            onClick={() => setExpanded((current) => !current)}
            aria-expanded={expanded}
            aria-controls={detailsId}
            sx={(theme) => ({
              alignSelf: 'flex-start',
              gap: jtSpacing.gap.sm,
              minHeight: 44,
              color: 'base.100',
              typography: 'button',
              '&:hover': { color: 'common.white' },
              '&.Mui-focusVisible': {
                outline: `2px solid ${theme.palette.common.white}`,
                outlineOffset: theme.spacing(0.5),
              },
            })}
          >
            {expanded ? 'Show less' : 'Read technical details'}
            <ExpandMoreIcon
              fontSize="inherit"
              sx={(theme) => ({
                transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: theme.transitions.create('transform'),
              })}
            />
          </ButtonBase>
        )}
      </Stack>
    </Box>
  )
}

/** A chapter's places, each opening on a full-width photo with its name set over it. */
export default function LocationCards({
  highlights,
  renderText,
  renderMapToggle,
}: {
  highlights: Highlight[]
  renderText: (text: string) => ReactNode
  /** Builds a place's map toggle; places the map doesn't draw return nothing. */
  renderMapToggle?: (highlight: Highlight) => ReactNode
}) {
  return (
    <Stack spacing={jtSpacing.section.sm} sx={{ mt: jtSpacing.component.md }}>
      {highlights.map((highlight) => (
        <LocationBanner
          key={highlight.title}
          highlight={highlight}
          renderText={renderText}
          mapToggle={renderMapToggle?.(highlight)}
        />
      ))}
    </Stack>
  )
}
