import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ForestRoundedIcon from '@mui/icons-material/ForestRounded'
import GrassRoundedIcon from '@mui/icons-material/GrassRounded'
import { Box, ButtonBase, Collapse, Stack, Typography } from '@mui/material'
import { useId, useState, type ReactNode } from 'react'
import type { ScenarioChapter } from '@/content/scenarios'
import { jtSpacing } from '@/theme'
import { FloodplainTileIcon } from '@/ui'
import HighlightPhoto from './HighlightPhoto'
import MapButton from './MapButton'
import {
  upstreamHabitatColor,
  upstreamSelectionKey,
  type UpstreamHabitat,
} from './upstreamHabitats'

type Highlight = NonNullable<ScenarioChapter['highlights']>[number]
type Habitat = UpstreamHabitat
const habitatColor = upstreamHabitatColor

/**
 * The name column: room for the longest name on two lines and the map button on one. Narrower
 * at lg, where the story shares the page with the map.
 */
const NAME_COLUMN = { sm: '13rem', lg: '12rem', xl: '13rem' }

function HabitatIcon({ habitat }: { habitat: Habitat }) {
  const sx = { width: 32, height: 32, display: 'block' }
  if (habitat === 'floodplain') return <FloodplainTileIcon size={32} />
  return habitat === 'forest' ? <ForestRoundedIcon sx={sx} /> : <GrassRoundedIcon sx={sx} />
}

/**
 * One upstream landscape as a card outlined in its color: its photo across the top, then icon,
 * name and map toggle on the left and the summary, with the rest a click away, on the right.
 */
function HabitatCard({
  highlight,
  renderText,
  selected,
  onSelect,
}: {
  highlight: Highlight
  renderText: (text: string) => ReactNode
  selected: boolean
  onSelect?: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  const detailsId = useId()
  const habitat = highlight.exploreHabitat
  const color = habitat ? habitatColor[habitat] : undefined

  return (
    <Box
      component="article"
      sx={{
        minWidth: 0,
        overflow: 'hidden',
        border: 1,
        borderColor: color ?? 'border.subtle',
        borderRadius: 2,
      }}
    >
      <HighlightPhoto
        photo={highlight.photo}
        color={color}
        edge="bottom"
        height={{ xs: 160, sm: 200 }}
        fallbackIcon={habitat && <HabitatIcon habitat={habitat} />}
      />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: `${NAME_COLUMN.sm} minmax(0, 1fr)`,
            lg: `${NAME_COLUMN.lg} minmax(0, 1fr)`,
            xl: `${NAME_COLUMN.xl} minmax(0, 1fr)`,
          },
          columnGap: { sm: jtSpacing.component.md, xl: jtSpacing.component.lg },
          rowGap: jtSpacing.component.sm,
          alignItems: 'start',
          minWidth: 0,
          p: { xs: jtSpacing.component.sm, sm: jtSpacing.component.md },
        }}
      >
        <Stack spacing={jtSpacing.gap.sm} sx={{ color, minWidth: 0 }}>
          {habitat && <HabitatIcon habitat={habitat} />}
          <Typography variant="h4" component="h4" sx={{ color }}>
            {highlight.title}
          </Typography>
          {habitat && color && onSelect && (
            <MapButton
              on={selected}
              onToggle={onSelect}
              color={color}
              label="Highlight"
              ariaLabel={`Highlight ${highlight.title.toLowerCase()} on the map`}
            />
          )}
        </Stack>

        <Box
          sx={{
            minWidth: 0,
            // A hairline sets the text apart from the name beside it
            pl: { sm: jtSpacing.component.md, xl: jtSpacing.component.lg },
            borderLeft: { xs: 0, sm: 1 },
            borderColor: { sm: 'border.subtle' },
          }}
        >
          <Typography variant="body2" sx={{ color: 'base.50' }}>
            {renderText(highlight.summary)}
          </Typography>

          {highlight.paragraphs.length > 0 && (
            <>
              <Collapse in={expanded} timeout="auto" unmountOnExit>
                <Stack
                  id={detailsId}
                  spacing={jtSpacing.gap.md}
                  sx={{ mt: jtSpacing.component.sm }}
                >
                  {highlight.paragraphs.map((paragraph) => (
                    <Typography variant="body2" key={paragraph} sx={{ color: 'base.100' }}>
                      {renderText(paragraph)}
                    </Typography>
                  ))}
                </Stack>
              </Collapse>
              <ButtonBase
                onClick={() => setExpanded((current) => !current)}
                aria-expanded={expanded}
                aria-controls={detailsId}
                sx={(theme) => ({
                  mt: jtSpacing.gap.xs,
                  gap: jtSpacing.gap.sm,
                  minHeight: 44,
                  color: color ?? 'base.100',
                  typography: 'button',
                  '&:hover': { color: 'common.white' },
                  '&.Mui-focusVisible': {
                    outline: `2px solid ${theme.palette.common.white}`,
                    outlineOffset: theme.spacing(0.5),
                  },
                })}
              >
                {expanded ? 'Show less' : 'Read more'}
                <ExpandMoreIcon
                  fontSize="inherit"
                  sx={(theme) => ({
                    transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: theme.transitions.create('transform'),
                  })}
                />
              </ButtonBase>
            </>
          )}
        </Box>
      </Box>
    </Box>
  )
}

/** Upstream landscapes as rows, each outlined in its landscape's color. */
export default function HabitatCards({
  highlights,
  renderText,
  selectedHabitatType,
  onSelectHabitat,
}: {
  highlights: Highlight[]
  renderText: (text: string) => ReactNode
  selectedHabitatType?: string | null
  /** Shows a landscape on the story map, or clears it when it is already showing. */
  onSelectHabitat?: (update: (current: string | null) => string | null) => void
}) {
  return (
    <Stack spacing={jtSpacing.gap.sm} sx={{ mt: jtSpacing.component.md }}>
      {highlights.map((highlight) => {
        const key = highlight.exploreHabitat && upstreamSelectionKey(highlight.exploreHabitat)
        return (
          <HabitatCard
            key={highlight.title}
            highlight={highlight}
            renderText={renderText}
            selected={key != null && selectedHabitatType === key}
            onSelect={
              key && onSelectHabitat
                ? () => onSelectHabitat((current) => (current === key ? null : key))
                : undefined
            }
          />
        )
      })}
    </Stack>
  )
}
