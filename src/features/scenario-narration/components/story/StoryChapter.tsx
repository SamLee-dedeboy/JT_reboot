import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { Box, Button, Stack, Typography, useMediaQuery, useTheme } from '@mui/material'
import { Link } from 'react-router-dom'
import type { ScenarioChapter } from '@/content/scenarios'
import { getLegendItem } from '@/map/scenarios/config'
import { jtSpacing, navigation } from '@/theme'
import ElevationExplorer from './ElevationExplorer'
import HabitatCards from './HabitatCards'
import HighlightedParagraph from './HighlightedParagraph'
import LandElevationDiagram from './LandElevationDiagram'
import LocationCards from './LocationCards'
import MapLegendRow, { MapToggle } from './MapLegendRow'
import ScenarioChip, { chipWidth } from './ScenarioChip'
import SectionBanner from './SectionBanner'
import TerritoriesButton from './TerritoriesButton'

const renderNarrationText = (text: string) => <HighlightedParagraph text={text} />
const renderBoldNarrationText = (text: string) => (
  <HighlightedParagraph text={text} boldPrimaryBlue />
)

/** One chapter of the story: its text, map keys and the map layers it can switch on. */
export default function StoryChapter({
  chapter,
  anchor,
  scenarioSlug,
  isTieredOutflows,
  boldPrimaryBlue,
  selectedHabitatType,
  onSelectHabitat,
  showTerritories = false,
  onToggleTerritories,
}: {
  chapter: ScenarioChapter
  anchor: string
  scenarioSlug: string
  isTieredOutflows: boolean
  boldPrimaryBlue: boolean
  selectedHabitatType: string | null
  onSelectHabitat: (update: (current: string | null) => string | null) => void
  showTerritories?: boolean
  onToggleTerritories?: () => void
}) {
  const theme = useTheme()
  const isSmUp = useMediaQuery(theme.breakpoints.up('sm'), { noSsr: true })
  const renderText = boldPrimaryBlue ? renderBoldNarrationText : renderNarrationText
  // The elevation chapter lays its habitats beside the elevation scale from sm up; below that
  // the scale stands alone above the usual list.
  const showExplorer = chapter.figure === 'landElevation' && isSmUp
  const chipColumn = chapter.chip != null && !chapter.banner
  const highlightsAsCards =
    chapter.highlights?.every((highlight) => highlight.exploreHabitat != null) ?? false

  const renderHighlight = (
    highlight: NonNullable<ScenarioChapter['highlights']>[number],
    kicker?: string,
  ) => {
    const habitatType = highlight.mapSelectionKey ?? highlight.mapHabitatType
    const symbol = habitatType ? getLegendItem(scenarioSlug, habitatType) : undefined

    return (
      <MapLegendRow
        key={highlight.title}
        title={highlight.title}
        kicker={kicker}
        stacked={showExplorer}
        summary={highlight.summary}
        paragraphs={highlight.paragraphs}
        renderText={renderText}
        // Beside the elevation scale the photo fills the habitat's band instead
        photo={showExplorer ? undefined : highlight.photo}
        symbol={symbol}
        selected={symbol != null && selectedHabitatType === habitatType}
        dimmed={
          symbol != null && selectedHabitatType != null && selectedHabitatType !== habitatType
        }
        onSelect={
          habitatType
            ? () => onSelectHabitat((current) => (current === habitatType ? null : habitatType))
            : undefined
        }
      />
    )
  }

  // On a location banner the map toggle sits under the photo
  const renderMapToggle = (highlight: NonNullable<ScenarioChapter['highlights']>[number]) => {
    const key = highlight.mapSelectionKey
    const symbol = key ? getLegendItem(scenarioSlug, key) : undefined
    if (!key || !symbol) return null
    return (
      <MapToggle
        title={highlight.title.split(':')[0]}
        symbol={symbol}
        selected={selectedHabitatType === key}
        dimmed={selectedHabitatType != null && selectedHabitatType !== key}
        onSelect={() => onSelectHabitat((current) => (current === key ? null : key))}
      />
    )
  }

  return (
    <Box
      component="section"
      id={anchor}
      sx={{
        // From lg up a section lands just under the story's sticky header
        scrollMarginTop: {
          xs: theme.spacing(jtSpacing.section.lg),
          lg: `${navigation.storyHeaderBottom.lg}px`,
          xl: `${navigation.storyHeaderBottom.xl}px`,
        },
        pt: jtSpacing.section.md,
        // A banner's own fade marks the start of the chapter, so it needs no rule above it
        borderTop: chapter.banner ? 0 : 1,
        borderColor: 'border.subtle',
        // A chip sits in a column beside the title, or on the banner when there is one
        ...(chipColumn && {
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: `${chipWidth}px minmax(0, 1fr)` },
          columnGap: jtSpacing.component.md,
          rowGap: jtSpacing.component.xs,
        }),
      }}
    >
      {chipColumn && (
        <Box sx={{ gridRow: { sm: '1 / 3' }, justifySelf: 'start' }}>
          <ScenarioChip>{chapter.chip}</ScenarioChip>
        </Box>
      )}
      {chapter.banner ? (
        <SectionBanner
          image={chapter.banner.image}
          alt={chapter.banner.alt}
          headingLevel="h3"
          chip={chapter.chip && <ScenarioChip>{chapter.chip}</ScenarioChip>}
        >
          {chapter.title}
        </SectionBanner>
      ) : (
        <Typography variant={chapter.chip ? 'h4' : 'h3'} component="h3">
          {chapter.title}
        </Typography>
      )}
      <Stack
        spacing={jtSpacing.gap.md}
        sx={{
          mt: jtSpacing.component.lg,
          minWidth: 0,
          ...(chipColumn && { gridColumn: { sm: 2 } }),
        }}
      >
        {chapter.paragraphs.map((paragraph) => (
          <Typography variant="body1" key={paragraph} sx={{ color: 'base.100' }}>
            <HighlightedParagraph
              text={paragraph}
              tieredOutflows={isTieredOutflows}
              boldPrimaryBlue={boldPrimaryBlue}
            />
          </Typography>
        ))}
        {chapter.figure === 'landElevation' && !showExplorer && (
          <Box sx={{ mt: jtSpacing.component.md }}>
            <LandElevationDiagram />
          </Box>
        )}
        {chapter.mapKey && (
          <Box
            aria-label={`${chapter.title} map key`}
            role="group"
            sx={{ mt: jtSpacing.component.md }}
          >
            {chapter.mapKey.map((selectionKey) => {
              const symbol = getLegendItem(scenarioSlug, selectionKey)
              return (
                symbol && <MapLegendRow key={selectionKey} title={symbol.label} symbol={symbol} />
              )
            })}
          </Box>
        )}
        {chapter.highlights && highlightsAsCards && (
          <HabitatCards
            highlights={chapter.highlights}
            renderText={renderText}
            selectedHabitatType={selectedHabitatType}
            onSelectHabitat={onSelectHabitat}
          />
        )}
        {chapter.highlights && chapter.highlightsLayout === 'locationCards' && (
          <LocationCards
            highlights={chapter.highlights}
            renderText={renderText}
            renderMapToggle={renderMapToggle}
          />
        )}
        {chapter.highlights && !highlightsAsCards && !chapter.highlightsLayout && (
          <Box
            component="aside"
            aria-label={`${chapter.title} interactive map layers`}
            sx={{ mt: jtSpacing.component.md }}
          >
            {showExplorer ? (
              <ElevationExplorer
                highlights={chapter.highlights}
                renderHighlight={renderHighlight}
                selectedHabitatType={selectedHabitatType}
              />
            ) : (
              chapter.highlights.map((highlight) => renderHighlight(highlight))
            )}
          </Box>
        )}
        {chapter.highlightsAction && (
          <Button
            component={Link}
            to={chapter.highlightsAction.href}
            variant="contained"
            endIcon={<ArrowForwardIcon />}
            sx={{ alignSelf: 'flex-start', mt: jtSpacing.component.lg }}
          >
            {chapter.highlightsAction.label}
          </Button>
        )}
        {chapter.subsections?.map((subsection) => (
          <Box
            id={subsection.id}
            key={subsection.title}
            // Its own topic: well clear of the cards and action above it
            sx={{
              // Doubled class so it outweighs the Stack's own spacing margin
              '&&': { mt: jtSpacing.section.md },
              pt: jtSpacing.section.md,
              borderTop: subsection.banner ? 0 : 1,
              borderColor: 'border.subtle',
            }}
          >
            {subsection.banner ? (
              <SectionBanner
                image={subsection.banner.image}
                alt={subsection.banner.alt}
                headingLevel="h4"
              >
                {subsection.title}
              </SectionBanner>
            ) : (
              <Typography variant="h4" component="h4">
                {subsection.title}
              </Typography>
            )}
            <Stack spacing={jtSpacing.gap.md} sx={{ mt: jtSpacing.component.md }}>
              {subsection.paragraphs.map((paragraph) => (
                <Typography variant="body1" key={paragraph} sx={{ color: 'base.100' }}>
                  <HighlightedParagraph
                    text={paragraph}
                    tieredOutflows={isTieredOutflows}
                    boldPrimaryBlue={boldPrimaryBlue}
                  />
                </Typography>
              ))}
              {subsection.mapToggle === 'territories' && onToggleTerritories && (
                <TerritoriesButton on={showTerritories} onToggle={onToggleTerritories} />
              )}
              {subsection.orderedItems && (
                <Box
                  component="ol"
                  sx={{
                    m: 0,
                    p: 0,
                    listStyle: 'none',
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: 'minmax(0, 1fr)',
                      sm: 'repeat(2, minmax(0, 1fr))',
                      lg: 'minmax(0, 1fr)',
                      xl: 'repeat(2, minmax(0, 1fr))',
                    },
                    gap: jtSpacing.gap.md,
                  }}
                >
                  {subsection.orderedItems.map((item, index) => (
                    <Box
                      component="li"
                      key={item}
                      sx={{ display: 'flex', gap: jtSpacing.gap.sm, alignItems: 'baseline' }}
                    >
                      <Typography
                        variant="numberArticle"
                        component="span"
                        aria-hidden="true"
                        sx={{ color: 'accent.yellow' }}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </Typography>
                      <Typography variant="body2" component="span" sx={{ color: 'base.50' }}>
                        {item}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
            </Stack>
          </Box>
        ))}
        {chapter.endingParagraphs?.map((paragraph) => (
          <Typography variant="body1" key={paragraph} sx={{ color: 'base.100' }}>
            <HighlightedParagraph
              text={paragraph}
              tieredOutflows={isTieredOutflows}
              boldPrimaryBlue={boldPrimaryBlue}
            />
          </Typography>
        ))}
        {chapter.primaryAction && (
          <Button
            component={Link}
            to={chapter.primaryAction.href}
            variant="outlined"
            endIcon={<ArrowForwardIcon />}
            sx={{ alignSelf: 'flex-start', mt: jtSpacing.component.lg }}
          >
            {chapter.primaryAction.label}
          </Button>
        )}
        {chapter.relatedLinks && (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            useFlexGap
            spacing={jtSpacing.gap.sm}
            sx={{ flexWrap: 'wrap', mt: jtSpacing.component.md }}
          >
            {chapter.relatedLinks.map((link) => (
              <Button
                key={link.href}
                component={Link}
                to={link.href}
                variant="outlined"
                endIcon={<ArrowForwardIcon />}
              >
                {link.label}
              </Button>
            ))}
          </Stack>
        )}
      </Stack>
    </Box>
  )
}
