// New Green Watershed's upstream restoration: what it restores, how the per-acre benefits
// were estimated, the nine scenarios, and how water, carbon and land cover would change.
// Laid out like a criterion's methodology page.
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ForestRoundedIcon from '@mui/icons-material/ForestRounded'
import GrassRoundedIcon from '@mui/icons-material/GrassRounded'
import {
  Box,
  Button,
  Container,
  ButtonBase,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  FloodplainTileIcon,
  Footer,
  Navbar,
  NumberedHeading,
  PageHero,
  NavRail,
  SectionBar,
} from '@/ui'
import { assetUrl } from '@/utils/baseUrl'
import { jtSpacing, navigation } from '@/theme'
import ChangeRangeChart from './ChangeRangeChart'
import {
  changesIntro,
  estimationIntro,
  estimationSteps,
  hero,
  involve,
  landCoverTakeaways,
  landscapeMethods,
  outcomeGroups,
  scenariosIntro,
  sources,
  uncertainties,
} from './content'
import { HABITAT_META } from './habitats'
import LandCoverChart from './LandCoverChart'
import { outcomeUnits, outcomes } from './outcomes'
import ScenarioFocusBar from './ScenarioFocusBar'
import ScenarioMatrix from './ScenarioMatrix'
import {
  isSameScenario,
  type OthersMode,
  type ScenarioFocus,
  type ScenarioKey,
} from './scenarioFocus'
import type { Landscape } from './types'
import WatershedMap from './WatershedMap'
import WatershedMapDialog from './WatershedMapDialog'

/** Sections listed in the page rail; ids match the section elements below. `barLabel` is the
 * name in the section bar (md to xl), where the questions would not fit. */
const pageSections = [
  { id: 'involve', label: 'What’s involved?', barLabel: 'Involved' },
  { id: 'scenarios', label: 'Which sub-scenarios?', barLabel: 'Sub-scenarios' },
  { id: 'changes', label: 'What changes?', barLabel: 'Changes' },
  { id: 'estimated', label: 'How estimated?', barLabel: 'Estimates' },
  { id: 'uncertain', label: 'What’s uncertain?', barLabel: 'Uncertainty' },
  { id: 'sources', label: 'Sources' },
]

/** Clears the sticky navbar, and below xl the section tabs, when a section is scrolled to. */
const sectionSx = { scrollMarginTop: 150 } as const
/** Prose that spans the full content width keeps a readable line length. */
const MEASURE = '72ch'

export default function UpstreamRestorationPage() {
  const theme = useTheme()
  const accent = theme.palette.primary.main
  // As on the scenario stories: the section rail from xl up, the section bar from md to xl; the
  // habitat map is a sticky column from lg up and opens full screen below lg.
  const isMdUp = useMediaQuery(theme.breakpoints.up('md'), { noSsr: true })
  const isLgUp = useMediaQuery(theme.breakpoints.up('lg'), { noSsr: true })
  const isXlUp = useMediaQuery(theme.breakpoints.up('xl'), { noSsr: true })
  const [mapOpen, setMapOpen] = useState(false)
  const [landscape, setLandscape] = useState<Landscape>('forests')
  /** The landscape picked out on the acreage chart and the habitat map, or null for all three. */
  const [mapLandscape, setMapLandscape] = useState<Landscape | null>(null)

  return (
    <>
      <Navbar />
      <Box component="main" sx={{ bgcolor: 'base.800', color: 'common.white' }}>
        <PageHero
          image="/images/scenarios/web/new-green-watershed.webp"
          eyebrow={hero.eyebrow}
          title={hero.title}
          titleColor="common.white"
          summary={hero.summary}
          summaryVariant="body1"
          accent={accent}
        >
          <Box>
            <Button
              component={Link}
              to="/scenarios/new-green-watershed"
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              sx={{
                color: accent,
                borderColor: accent,
                '&:hover': { borderColor: accent, bgcolor: alpha(accent, 0.12) },
              }}
            >
              Back to New Green Watershed
            </Button>
          </Box>
        </PageHero>
        {isMdUp && !isXlUp && <SectionBar sections={pageSections} sticky />}

        {/* The story pages' frame: the section rail joins the columns from xl up. */}
        <Container
          maxWidth={false}
          sx={{
            width: { xs: 1, sm: '90dvw' },
            px: { xs: jtSpacing.component.md, sm: 0 },
            py: { xs: jtSpacing.section.lg, md: jtSpacing.section.xl },
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', xl: `${navigation.railColumn} minmax(0, 1fr)` },
            gap: jtSpacing.section.md,
            alignItems: 'start',
          }}
        >
          {isXlUp && (
            <NavRail
              variant="page"
              items={pageSections}
              ariaLabel="Upstream restoration sections"
            />
          )}

          <Stack spacing={jtSpacing.section.xl} sx={{ minWidth: 0 }}>
            {/* From lg up the opening sections sit beside the habitat map, which stays pinned. */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) minmax(320px, .9fr)' },
                gap: jtSpacing.section.md,
                alignItems: 'start',
              }}
            >
              <Stack spacing={jtSpacing.section.xl} sx={{ minWidth: 0 }}>
                <InvolveSection accent={accent} />
                <Box
                  component="section"
                  id="scenarios"
                  aria-labelledby="scenarios-title"
                  sx={sectionSx}
                >
                  <NumberedHeading
                    variant="h3"
                    title="What are the nine watershed restoration sub-scenarios?"
                    id="scenarios-title"
                    accent={accent}
                  />
                  <Typography variant="body1" sx={{ color: 'base.100' }}>
                    <HabitatInlineText text={scenariosIntro} />
                  </Typography>
                  <Box sx={{ mt: jtSpacing.gap.lg }}>
                    <ScenarioMatrix
                      landscape={mapLandscape}
                      onLandscapeChange={setMapLandscape}
                      onShowMap={isLgUp ? undefined : () => setMapOpen(true)}
                    />
                  </Box>
                </Box>
              </Stack>
              {isLgUp && <WatershedMap highlighted={mapLandscape} />}
            </Box>
            <ChangesSection accent={accent} />
            <EstimatedSection
              accent={accent}
              landscape={landscape}
              onLandscapeChange={setLandscape}
            />
            <UncertainSection accent={accent} />
            <Box component="section" id="sources" aria-labelledby="sources-title" sx={sectionSx}>
              <NumberedHeading variant="h3" title="Sources" id="sources-title" accent={accent} />
              <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
                {sources.map((source, index) => (
                  <Typography
                    key={source}
                    component="li"
                    variant="body2"
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: '2.5em minmax(0, 1fr)',
                      color: 'base.100',
                      py: jtSpacing.component.xs,
                      borderTop: 1,
                      borderColor: 'border.subtle',
                    }}
                  >
                    <Typography component="span" variant="numberBadge" sx={{ color: accent }}>
                      {index + 1}.
                    </Typography>
                    <span>{source}</span>
                  </Typography>
                ))}
              </Box>
            </Box>
          </Stack>
        </Container>
      </Box>
      <Footer />
      {!isLgUp && (
        <WatershedMapDialog
          open={mapOpen}
          onClose={() => setMapOpen(false)}
          landscape={mapLandscape}
          onLandscapeChange={setMapLandscape}
        />
      )}
    </>
  )
}

function InvolveSection({ accent }: { accent: string }) {
  return (
    <Box component="section" id="involve" aria-labelledby="involve-title" sx={sectionSx}>
      <NumberedHeading
        variant="h3"
        title="What does upstream restoration involve?"
        id="involve-title"
        accent={accent}
      />
      <Stack spacing={jtSpacing.gap.md}>
        {involve.map((paragraph) => (
          <Typography key={paragraph} variant="body1" sx={{ color: 'base.100' }}>
            <HabitatInlineText text={paragraph} />
          </Typography>
        ))}
      </Stack>
    </Box>
  )
}

const habitatTermPattern = /(montane forests|wet meadows|floodplains|forests|meadows)/gi
/** The prose's inline markup: `**bold**` and `[[brick red]]`. */
const markupPattern = /(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/g

/** Prose with its markup applied and the landscapes' names in their colors. */
function HabitatInlineText({ text }: { text: string }) {
  return text.split(markupPattern).map((part, index) => {
    if (part.startsWith('**'))
      return (
        <Box component="strong" key={index} sx={{ fontWeight: 700, color: 'common.white' }}>
          {part.slice(2, -2)}
        </Box>
      )
    if (part.startsWith('[['))
      return (
        <Box component="span" key={index} sx={{ color: 'accent.brickText' }}>
          {part.slice(2, -2)}
        </Box>
      )
    return <HabitatNames key={index} text={part} />
  })
}

function HabitatNames({ text }: { text: string }) {
  return text.split(habitatTermPattern).map((part, index) => {
    const normalized = part.toLowerCase()
    const landscape = normalized.includes('forest')
      ? 'forests'
      : normalized.includes('meadow')
        ? 'meadows'
        : normalized.includes('floodplain')
          ? 'floodplains'
          : null

    return landscape ? (
      <Box
        component="span"
        key={`${part}-${index}`}
        sx={{ color: HABITAT_META[landscape].baseColor }}
      >
        {part}
      </Box>
    ) : (
      part
    )
  })
}

function EstimatedSection({
  accent,
  landscape,
  onLandscapeChange,
}: {
  accent: string
  landscape: Landscape
  onLandscapeChange: (landscape: Landscape) => void
}) {
  const method = landscapeMethods.find((item) => item.id === landscape) ?? landscapeMethods[0]
  const color = HABITAT_META[landscape].baseColor
  const [lead, ...details] = method.spec

  return (
    <Box component="section" id="estimated" aria-labelledby="estimated-title" sx={sectionSx}>
      <NumberedHeading
        variant="h3"
        title="How were the benefits estimated?"
        id="estimated-title"
        accent={accent}
      />
      <Typography variant="body1" sx={{ color: 'base.50', maxWidth: MEASURE }}>
        {estimationIntro}
      </Typography>

      {/* Steps in order along a rail; each node carries the step number */}
      <Box component="ol" sx={{ m: 0, p: 0, mt: jtSpacing.section.sm, listStyle: 'none' }}>
        {estimationSteps.map((step, index) => (
          <Box
            component="li"
            key={step.title}
            sx={{
              position: 'relative',
              display: 'grid',
              gridTemplateColumns: '40px minmax(0, 1fr)',
              columnGap: { xs: jtSpacing.gap.md, md: jtSpacing.gap.lg },
              pb: index === estimationSteps.length - 1 ? 0 : jtSpacing.component.lg,
              '&::before':
                index === estimationSteps.length - 1
                  ? undefined
                  : {
                      content: '""',
                      position: 'absolute',
                      left: 19,
                      top: 40,
                      bottom: 0,
                      borderLeft: 2,
                      borderColor: alpha(accent, 0.35),
                    },
            }}
          >
            <Box
              aria-hidden="true"
              sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                border: 2,
                borderColor: accent,
                display: 'grid',
                placeItems: 'center',
                bgcolor: 'base.800',
              }}
            >
              <Typography variant="numberBadge" component="span" sx={{ color: accent }}>
                {String(index + 1).padStart(2, '0')}
              </Typography>
            </Box>
            <Stack spacing={jtSpacing.gap.xs} sx={{ pt: 0.75 }}>
              <Typography variant="h4" component="h3">
                {step.title}
              </Typography>
              <Typography variant="body1" sx={{ color: 'base.100' }}>
                {step.body}
              </Typography>
            </Stack>
          </Box>
        ))}
      </Box>

      {/* Per-acre metrics for each landscape: pick a landscape card, its details show below */}
      <Box
        sx={{
          mt: jtSpacing.section.sm,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
          gap: jtSpacing.gap.sm,
        }}
      >
        {landscapeMethods.map((item) => (
          <LandscapeCard
            key={item.id}
            landscape={item.id}
            title={item.title}
            summary={item.summary}
            selected={item.id === landscape}
            onSelect={() => onLandscapeChange(item.id)}
          />
        ))}
      </Box>

      <Box
        id="landscape-panel"
        role="region"
        aria-label={method.title}
        sx={{ pt: jtSpacing.section.sm }}
      >
        {/* The strategies beside the per-acre metrics from lg up; stacked, a rule between them */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, .8fr) minmax(0, 1.2fr)' },
            gap: { xs: jtSpacing.gap.lg, lg: jtSpacing.section.sm },
            alignItems: 'start',
          }}
        >
          <Box
            sx={{
              pb: { xs: jtSpacing.gap.lg, lg: 0 },
              borderBottom: { xs: 1, lg: 0 },
              borderColor: 'border.subtle',
            }}
          >
            <Typography component="p" variant="navigationSubLabel" sx={{ color }}>
              {lead.label}
            </Typography>
            <Typography
              component="p"
              variant="editorialEmphasis"
              sx={{ maxWidth: '100ch', mt: 0.5, color: 'base.50' }}
            >
              {lead.value}
            </Typography>
            <Box component="dl" sx={{ m: 0, mt: jtSpacing.gap.sm }}>
              {details.map((row, index) => (
                <Box
                  key={row.label}
                  sx={{
                    maxWidth: '100ch',
                    mt: index ? jtSpacing.gap.xs : 0,
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '12em minmax(0, 1fr)' },
                    alignItems: 'baseline',
                  }}
                >
                  <Typography
                    component="dt"
                    variant="navigationSubLabel"
                    sx={{ color: 'base.200' }}
                  >
                    {row.label}
                  </Typography>
                  <Typography component="dd" variant="body2" sx={{ m: 0, color: 'base.100' }}>
                    {row.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          <Box>
            <Box component="figure" sx={{ m: 0 }}>
              <Typography
                component="figcaption"
                variant="navigationLabel"
                sx={{ display: 'block', mb: jtSpacing.gap.sm }}
              >
                Per-acre metrics
              </Typography>
              <Box
                sx={{ overflowX: 'auto', border: 1, borderColor: 'border.subtle', borderRadius: 1 }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: alpha(color, 0.1) }}>
                      {['Benefit', 'Range', 'Average'].map((column) => (
                        <TableCell
                          key={column}
                          sx={{
                            typography: 'chartTitle',
                            color: 'base.50',
                            whiteSpace: 'nowrap',
                            borderBottom: 2,
                            borderBottomColor: color,
                          }}
                        >
                          {column}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {method.metrics.map((row) => (
                      <TableRow
                        key={row.benefit}
                        sx={{
                          '&:nth-of-type(even)': { bgcolor: 'translucent.100' },
                          '&:last-of-type td': { borderBottom: 0 },
                        }}
                      >
                        {[row.benefit, row.range, row.average ?? '—'].map((cell, index) => (
                          <TableCell
                            key={`${row.benefit}-${index}`}
                            sx={{
                              typography: 'body2',
                              color: index ? 'base.100' : 'common.white',
                              verticalAlign: 'top',
                              borderColor: 'border.subtle',
                            }}
                          >
                            {cell}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
              {method.metricNote && (
                <Typography
                  component="p"
                  variant="captionSmall"
                  sx={{ color: 'base.200', mt: jtSpacing.gap.sm }}
                >
                  {method.metricNote}
                </Typography>
              )}
            </Box>
          </Box>
        </Box>

        {method.caveat && (
          <Box
            sx={{
              mt: jtSpacing.gap.lg,
              p: jtSpacing.component.md,
              bgcolor: alpha(color, 0.06),
            }}
          >
            <Typography variant="navigationSubLabel" component="h3" sx={{ color }}>
              Caveat
            </Typography>
            <Typography variant="body2" sx={{ color: 'base.100', mt: jtSpacing.gap.xs }}>
              {method.caveat}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  )
}

/** A landscape's icon, as on the scenario story's habitat cards. */
function LandscapeIcon({ landscape, size = 32 }: { landscape: Landscape; size?: number }) {
  const sx = { width: size, height: size, display: 'block' }
  if (landscape === 'floodplains') return <FloodplainTileIcon size={size} />
  return landscape === 'forests' ? <ForestRoundedIcon sx={sx} /> : <GrassRoundedIcon sx={sx} />
}

/** A landscape as a card in its color; selecting it shows its per-acre metrics below the row. */
function LandscapeCard({
  landscape,
  title,
  summary,
  selected,
  onSelect,
}: {
  landscape: Landscape
  title: string
  summary: string
  selected: boolean
  onSelect: () => void
}) {
  const color = HABITAT_META[landscape].baseColor
  return (
    <ButtonBase
      onClick={onSelect}
      aria-pressed={selected}
      aria-controls="landscape-panel"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        gap: jtSpacing.gap.sm,
        p: jtSpacing.component.md,
        textAlign: 'left',
        color: 'inherit',
        border: 1,
        borderColor: selected ? color : 'border.subtle',
        borderTop: 3,
        borderTopColor: selected ? color : 'border.subtle',
        borderRadius: 1,
        bgcolor: selected ? alpha(color, 0.1) : 'transparent',
        '&:hover': { bgcolor: selected ? alpha(color, 0.1) : 'translucent.100' },
        '&.Mui-focusVisible': { outline: 2, outlineColor: color, outlineOffset: 2 },
      }}
    >
      <Box component="span" sx={{ color }}>
        <LandscapeIcon landscape={landscape} />
      </Box>
      <Typography component="span" variant="h4" sx={{ color }}>
        {title}
      </Typography>
      <Typography component="span" variant="body2" sx={{ color: 'base.100' }}>
        {summary}
      </Typography>
    </ButtonBase>
  )
}

/** A chart group's title and takeaways beside its chart, stacked below md. */
function OutcomeBlock({
  title,
  takeaways,
  accent,
  children,
}: {
  title: string
  takeaways: string[]
  accent: string
  children: ReactNode
}) {
  return (
    <Box sx={{ pt: jtSpacing.section.sm, borderTop: 1, borderColor: 'border.subtle' }}>
      <Typography variant="h4" component="h3">
        {title}
      </Typography>
      <Box
        component="ul"
        sx={{
          m: 0,
          mt: jtSpacing.gap.sm,
          mb: jtSpacing.gap.lg,
          pl: jtSpacing.component.md,
          maxWidth: MEASURE,
        }}
      >
        {takeaways.map((takeaway) => (
          <Typography
            key={takeaway}
            component="li"
            variant="body1"
            sx={{ display: 'list-item', color: 'base.100', '&::marker': { color: accent } }}
          >
            {takeaway}
          </Typography>
        ))}
      </Box>
      {children}
    </Box>
  )
}

function ChangesSection({ accent }: { accent: string }) {
  const [scenario, setScenario] = useState<ScenarioKey | null>(null)
  const [others, setOthers] = useState<OthersMode>('faded')
  const focus: ScenarioFocus = {
    scenario,
    others,
    onPick: (picked) => setScenario((current) => (isSameScenario(current, picked) ? null : picked)),
  }

  return (
    <Box component="section" id="changes" aria-labelledby="changes-title" sx={sectionSx}>
      <NumberedHeading
        variant="h3"
        title="How would the watershed change?"
        id="changes-title"
        accent={accent}
      />
      <Typography
        variant="body1"
        sx={{ color: 'base.100', mb: jtSpacing.section.sm, maxWidth: MEASURE }}
      >
        {changesIntro}
      </Typography>
      <ScenarioFocusBar
        scenario={scenario}
        others={others}
        onPick={focus.onPick}
        onShowAll={() => setScenario(null)}
        onOthersChange={setOthers}
      />
      <Stack spacing={jtSpacing.section.sm}>
        {outcomeGroups.map((group) => (
          <OutcomeBlock
            key={group.id}
            title={group.title}
            takeaways={group.takeaways}
            accent={accent}
          >
            {/* Each chart is three panels wide, one per prioritized landscape, so they stack */}
            <Stack spacing={jtSpacing.gap.xl}>
              {group.metrics.map(({ metric, label }) => (
                <ChangeRangeChart
                  key={metric}
                  title={label}
                  unit={outcomeUnits[metric]}
                  records={outcomes.filter((record) => record.metric === metric)}
                  focus={focus}
                />
              ))}
            </Stack>
          </OutcomeBlock>
        ))}
        <OutcomeBlock title="Land cover" takeaways={landCoverTakeaways} accent={accent}>
          <LandCoverChart outcomes={outcomes} focus={focus} />
        </OutcomeBlock>
      </Stack>
    </Box>
  )
}

function UncertainSection({ accent }: { accent: string }) {
  return (
    <Box component="section" id="uncertain" aria-labelledby="uncertain-title" sx={sectionSx}>
      <NumberedHeading
        variant="h3"
        title="What remains uncertain?"
        id="uncertain-title"
        accent={accent}
      />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'repeat(3, minmax(0, 1fr))' },
          gap: jtSpacing.gap.lg,
        }}
      >
        {/* Three cards across from lg up; below that each card sets its photo beside its text */}
        {uncertainties.map((item) => {
          const meta = HABITAT_META[item.landscape]
          return (
            <Box
              key={item.title}
              component="article"
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 2fr) minmax(0, 3fr)', lg: '1fr' },
                gridTemplateRows: { lg: 'auto 1fr' },
                overflow: 'hidden',
                border: 1,
                borderColor: 'border.subtle',
                borderRadius: 1,
                bgcolor: 'base.700',
              }}
            >
              <Box
                component="img"
                src={assetUrl(item.photo.image)}
                alt={item.photo.alt}
                loading="lazy"
                sx={{
                  display: 'block',
                  width: 1,
                  height: { sm: 1, lg: 'auto' },
                  minHeight: { sm: 200, lg: 0 },
                  aspectRatio: { xs: '16 / 9', sm: 'auto', lg: '16 / 9' },
                  objectFit: 'cover',
                  borderBottom: { xs: 3, sm: 0, lg: 3 },
                  borderRight: { sm: 3, lg: 0 },
                  borderColor: meta.baseColor,
                  bgcolor: 'base.600',
                }}
              />
              <Stack spacing={jtSpacing.gap.sm} sx={{ p: jtSpacing.component.md }}>
                <Typography
                  variant="eyebrow"
                  component="p"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 1,
                    color: meta.baseColor,
                  }}
                >
                  <LandscapeIcon landscape={item.landscape} size={20} />
                  {meta.label}
                </Typography>
                <Typography variant="h4" component="h3">
                  {item.title}
                </Typography>
                <Typography variant="body1" sx={{ color: 'base.100' }}>
                  {item.body}
                </Typography>
              </Stack>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}
