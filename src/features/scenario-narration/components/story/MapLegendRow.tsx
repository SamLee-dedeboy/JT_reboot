import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import {
  Box,
  ButtonBase,
  Collapse,
  Stack,
  Typography,
  type SxProps,
  type Theme,
} from '@mui/material'
import { useId, useState, type ReactNode } from 'react'
import type { StoryPhoto } from '@/content/scenarios'
import type { LegendItem } from '@/map/scenarios/config'
import { jtSpacing } from '@/theme'
import HighlightPhoto from './HighlightPhoto'
import ScenarioChip from './ScenarioChip'

/** Wide enough for the toggle's label, so titles line up from row to row. */
const symbolColumnWidth = 124
/** A row's photo column: a fair share of the row, within bounds. */
const photoColumn = 'clamp(9rem, 32%, 14rem)'

interface HighlightProps {
  title: string
  /** A short line above the title, such as the elevation zone a habitat belongs to. */
  kicker?: string
  /** Puts the map toggle above the text at every width, for narrow columns. */
  stacked?: boolean
  summary?: string
  paragraphs?: string[]
  /** The map symbol for this row. Rows without a map feature have no chip or toggle. */
  symbol?: LegendItem
  selected?: boolean
  /** Another row is selected. */
  dimmed?: boolean
  onSelect?: () => void
  renderText?: (text: string) => ReactNode
  /** A photo of the habitat, beside the row from sm up and above it on phones. */
  photo?: StoryPhoto
}

/** A feature's map chip with "Show on map", switching its highlight on the map. */
export function MapToggle({
  title,
  symbol,
  selected,
  dimmed = false,
  onSelect,
  sx,
}: {
  /** The feature's name, for the button's accessible label. */
  title: string
  symbol: LegendItem
  selected: boolean
  dimmed?: boolean
  onSelect: () => void
  /** Layout only: how the chip and label sit together. */
  sx?: SxProps<Theme>
}) {
  return (
    <ButtonBase
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`${selected ? 'Clear' : 'Show'} ${title} on the map`}
      sx={[
        (theme) => ({
          alignSelf: 'start',
          justifySelf: 'start',
          alignItems: 'center',
          gap: jtSpacing.gap.sm,
          minHeight: 44,
          color: selected ? 'primary.main' : 'base.100',
          transition: theme.transitions.create('color'),
          '&:hover': { color: selected ? 'primary.main' : 'common.white' },
          '&.Mui-focusVisible': {
            outline: `2px solid ${theme.palette.common.white}`,
            outlineOffset: theme.spacing(0.5),
          },
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <ScenarioChip symbol={symbol} selected={selected} dimmed={dimmed} />
      <Typography
        variant="captionSmall"
        component="span"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: jtSpacing.gap.sm,
          color: 'inherit',
          whiteSpace: 'nowrap',
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            width: 9,
            height: 9,
            flex: '0 0 auto',
            boxSizing: 'border-box',
            border: '1.5px solid',
            borderRadius: '50%',
            bgcolor: selected ? 'currentColor' : 'transparent',
          }}
        />
        {selected ? 'On map' : 'Show on map'}
      </Typography>
    </ButtonBase>
  )
}

export default function MapLegendRow({
  title,
  kicker,
  stacked = false,
  summary,
  paragraphs = [],
  symbol,
  selected = false,
  dimmed = false,
  onSelect,
  renderText,
  photo,
}: HighlightProps) {
  const [expanded, setExpanded] = useState(false)
  const detailsId = useId()
  // Beside a photo the toggle sits above the text, as in a narrow column
  const stackToggle = stacked || photo != null

  const body = (
    <>
      {symbol && !onSelect && <ScenarioChip symbol={symbol} />}
      {symbol && onSelect && (
        <MapToggle
          title={title}
          symbol={symbol}
          selected={selected}
          dimmed={dimmed}
          onSelect={onSelect}
          sx={{
            flexDirection: stackToggle ? 'row' : { xs: 'row', sm: 'column' },
            alignItems: stackToggle ? 'center' : { xs: 'center', sm: 'flex-start' },
          }}
        />
      )}

      <Box sx={{ minWidth: 0 }}>
        {kicker && (
          <Typography
            variant="columnHead"
            component="p"
            sx={{ mb: jtSpacing.gap.xs, color: selected ? 'primary.main' : 'base.200' }}
          >
            {kicker}
          </Typography>
        )}
        <Typography
          variant="h4"
          component="h4"
          sx={(theme) => ({
            color: dimmed ? 'base.100' : 'common.white',
            transition: theme.transitions.create('color'),
          })}
        >
          {title}
        </Typography>
        {summary && (
          <Typography variant="body2" sx={{ mt: jtSpacing.component.sm, color: 'base.50' }}>
            {renderText ? renderText(summary) : summary}
          </Typography>
        )}

        {paragraphs.length > 0 && (
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Stack id={detailsId} spacing={jtSpacing.gap.md} sx={{ mt: jtSpacing.component.md }}>
              {paragraphs.map((paragraph) => (
                <Typography variant="body2" key={paragraph} sx={{ color: 'base.100' }}>
                  {renderText ? renderText(paragraph) : paragraph}
                </Typography>
              ))}
            </Stack>
          </Collapse>
        )}

        {paragraphs.length > 0 && (
          <Box sx={{ mt: jtSpacing.component.sm }}>
            <ButtonBase
              onClick={() => setExpanded((current) => !current)}
              aria-expanded={expanded}
              aria-controls={detailsId}
              sx={(theme) => ({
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
              {expanded ? 'Hide technical details' : 'Read technical details'}
              <ExpandMoreIcon
                fontSize="inherit"
                sx={(theme) => ({
                  transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: theme.transitions.create('transform'),
                })}
              />
            </ButtonBase>
          </Box>
        )}
      </Box>
    </>
  )

  const row = {
    columnGap: jtSpacing.component.md,
    py: jtSpacing.component.lg,
    borderTop: 1,
    borderColor: 'border.subtle',
  }

  if (photo) {
    return (
      <Box
        component="section"
        sx={{
          ...row,
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: `${photoColumn} minmax(0, 1fr)` },
          rowGap: jtSpacing.component.sm,
          alignItems: 'start',
        }}
      >
        <HighlightPhoto photo={photo} color={symbol?.color} />
        <Box sx={{ display: 'grid', rowGap: jtSpacing.component.xs, minWidth: 0 }}>{body}</Box>
      </Box>
    )
  }

  return (
    <Box
      component="section"
      sx={{
        ...row,
        display: 'grid',
        gridTemplateColumns:
          symbol && !stacked
            ? { xs: 'minmax(0, 1fr)', sm: `${symbolColumnWidth}px minmax(0, 1fr)` }
            : 'minmax(0, 1fr)',
        rowGap: jtSpacing.component.xs,
      }}
    >
      {body}
    </Box>
  )
}
