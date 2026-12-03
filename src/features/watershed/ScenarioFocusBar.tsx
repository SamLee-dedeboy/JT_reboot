// The control above the outcome charts: all nine scenarios, or one picked from a grid laid
// out like the scenario matrix (each button shows that scenario's acreage bar) and followed
// through every chart, with the other eight faded beside it or hidden. Its layout follows
// its own width: the status sits beside the grid when there is room, below it otherwise.
import { Box, ButtonBase, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { visuallyHidden } from '@mui/utils'
import { jtSpacing, navigation, ranking } from '@/theme'
import { Segmented } from '@/ui'
import { focusRing } from '@/ui/focusRing'
import { stackPieces } from './chartUtils'
import {
  HABITAT_META,
  LANDSCAPES,
  LEVEL_LABELS,
  PRIORITIES,
  RESTORATION_LEVELS,
  formatCompact,
  landscapeOf,
  scenarioAcres,
} from './habitats'
import { HabitatIcon } from './ScenarioMatrix'
import { isSameScenario, type OthersMode, type ScenarioKey } from './scenarioFocus'

const totalOf = (acres: Record<string, number>) =>
  Object.values(acres).reduce((sum, value) => sum + value, 0)

/** The largest scenario, so every button's bar shares one scale. */
const MAX_ACRES = Math.max(
  ...RESTORATION_LEVELS.flatMap((level) =>
    PRIORITIES.map((priority) => totalOf(scenarioAcres(level, priority))),
  ),
)

const OTHERS_OPTIONS = [
  { value: 'faded' as const, label: 'Faded' },
  { value: 'hidden' as const, label: 'Hidden' },
]

/** Bar widths at which the status moves beside the grid, and the grid drops to icons. */
const WIDE = '@container scenarioBar (min-width: 52rem)'
const NARROW = '@container scenarioBar (max-width: 30rem)'
/** A grid wide enough to name each column "Prioritize …" rather than just the landscape. */
const GRID_ROOMY = '@container scenarioGrid (min-width: 50rem)'
/** A scenario button too narrow to fit its bar beside its number. */
const CHIP_NARROW = '@container scenarioChip (max-width: 9rem)'

/** A scenario's acres per landscape as one small stacked bar, on the largest scenario's scale. */
function MiniBar({ acres }: { acres: Record<string, number> }) {
  // In a 0–100 box stretched to the button: shares of the largest scenario
  const pieces = stackPieces(
    LANDSCAPES.map((landscape) => acres[landscape]),
    MAX_ACRES,
    100,
    2.5,
  )
  return (
    <Box
      component="svg"
      aria-hidden
      viewBox="0 0 100 8"
      preserveAspectRatio="none"
      sx={{
        display: 'block',
        width: '100%',
        height: 8,
        flex: '1 1 0',
        minWidth: 0,
        [CHIP_NARROW]: { flex: 'none' },
      }}
    >
      {pieces.map((piece, index) => (
        <rect
          key={LANDSCAPES[index]}
          x={piece.x}
          y={0}
          width={piece.width}
          height={8}
          fill={HABITAT_META[LANDSCAPES[index]].baseColor}
        />
      ))}
    </Box>
  )
}

function ScenarioChip({
  level,
  priority,
  scenario,
  onPick,
}: {
  level: ScenarioKey['level']
  priority: ScenarioKey['priority']
  scenario: ScenarioKey | null
  onPick: (scenario: ScenarioKey) => void
}) {
  const meta = HABITAT_META[landscapeOf(priority)]
  const acres = scenarioAcres(level, priority)
  const total = totalOf(acres)
  const on = isSameScenario(scenario, { priority, level })

  return (
    <ButtonBase
      onClick={() => onPick({ priority, level })}
      aria-pressed={on}
      aria-label={`${LEVEL_LABELS[level]} restoration, prioritize ${meta.label.toLowerCase()}: ${formatCompact(total)} acres`}
      sx={{
        display: 'block',
        // The button is its own container: a narrow one puts the bar above the number
        containerType: 'inline-size',
        containerName: 'scenarioChip',
        minHeight: 36,
        px: 1.25,
        border: 1,
        borderColor: on ? meta.baseColor : 'border.default',
        borderRadius: 1,
        bgcolor: on ? alpha(meta.baseColor, 0.16) : 'transparent',
        boxShadow: on ? `inset 0 0 0 1px ${meta.baseColor}` : 'none',
        opacity: scenario && !on ? 0.55 : 1,
        transition: 'opacity 160ms ease, background-color 160ms ease',
        '&:hover': { borderColor: on ? meta.baseColor : 'border.strong', opacity: 1 },
        '&.Mui-focusVisible': focusRing,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          minHeight: 34,
          [CHIP_NARROW]: { flexDirection: 'column', alignItems: 'stretch', gap: 0.5, py: 0.75 },
        }}
      >
        <MiniBar acres={acres} />
        <Typography
          aria-hidden
          variant="chartValue"
          component="span"
          sx={{
            flex: '0 0 auto',
            textAlign: 'right',
            color: on ? 'common.white' : 'base.100',
            [CHIP_NARROW]: { textAlign: 'left' },
          }}
        >
          {formatCompact(total)}
        </Typography>
      </Box>
    </ButtonBase>
  )
}

export default function ScenarioFocusBar({
  scenario,
  others,
  onPick,
  onShowAll,
  onOthersChange,
}: {
  scenario: ScenarioKey | null
  others: OthersMode
  onPick: (scenario: ScenarioKey) => void
  onShowAll: () => void
  onOthersChange: (others: OthersMode) => void
}) {
  const focusColor = scenario ? HABITAT_META[landscapeOf(scenario.priority)].baseColor : undefined

  return (
    <Box
      sx={{
        // Stays in view while the charts scroll past, on wider screens: under the navbar and,
        // below xl, under the page's section bar
        position: { xs: 'static', md: 'sticky' },
        top: {
          md: navigation.barHeight.md + navigation.sectionBarHeight,
          xl: navigation.barHeight.md,
        },
        zIndex: 80,
        mb: jtSpacing.section.sm,
        containerType: 'inline-size',
        containerName: 'scenarioBar',
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: jtSpacing.gap.md,
          px: { xs: jtSpacing.gap.md, md: jtSpacing.component.sm },
          py: jtSpacing.gap.md,
          bgcolor: 'base.800',
          border: 1,
          borderColor: 'border.default',
          borderRadius: 2,
          boxShadow: navigation.dropdownShadow,
          [WIDE]: {
            gridTemplateColumns: 'minmax(0, 1fr) 17rem',
            gap: jtSpacing.gap.lg,
          },
        }}
      >
        {/* The nine scenarios, laid out like the scenario matrix */}
        <Box
          role="group"
          aria-label="Focus on one scenario"
          sx={{
            containerType: 'inline-size',
            containerName: 'scenarioGrid',
            display: 'grid',
            // Level names take one or two lines, as the width allows
            gridTemplateColumns: 'fit-content(9rem) repeat(3, minmax(0, 1fr))',
            // Narrow: level names sit above their row, leaving the width to the buttons
            [NARROW]: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
            alignItems: 'center',
            columnGap: jtSpacing.gap.sm,
            rowGap: jtSpacing.gap.xs,
          }}
        >
          <Box aria-hidden sx={{ [NARROW]: { display: 'none' } }} />
          {PRIORITIES.map((priority) => {
            const meta = HABITAT_META[landscapeOf(priority)]
            return (
              <Box
                key={priority}
                sx={{
                  alignSelf: 'end',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.75,
                  pb: 0.5,
                  minWidth: 0,
                }}
              >
                <Box aria-hidden sx={{ display: 'flex', flex: 'none' }}>
                  <HabitatIcon landscape={landscapeOf(priority)} />
                </Box>
                <Typography
                  variant="body2"
                  component="p"
                  sx={{ color: meta.baseColor, whiteSpace: 'nowrap', [NARROW]: visuallyHidden }}
                >
                  <Box
                    component="span"
                    sx={{ display: 'none', [GRID_ROOMY]: { display: 'inline' } }}
                  >
                    Prioritize {meta.label.toLowerCase()}
                  </Box>
                  <Box component="span" sx={{ [GRID_ROOMY]: { display: 'none' } }}>
                    {meta.label}
                  </Box>
                </Typography>
              </Box>
            )
          })}
          {RESTORATION_LEVELS.map((level) => [
            <Typography
              key={`${level}-label`}
              variant="body2"
              component="p"
              sx={{
                color: 'common.white',
                pr: jtSpacing.gap.xs,
                [NARROW]: { gridColumn: '1 / -1', mt: jtSpacing.gap.xs },
              }}
            >
              {LEVEL_LABELS[level]} restoration
            </Typography>,
            ...PRIORITIES.map((priority) => (
              <ScenarioChip
                key={`${level}-${priority}`}
                level={level}
                priority={priority}
                scenario={scenario}
                onPick={onPick}
              />
            )),
          ])}
        </Box>

        {/* What is showing; back to all nine, and the other eight while one is in focus */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            columnGap: jtSpacing.gap.lg,
            rowGap: jtSpacing.gap.sm,
            pt: jtSpacing.gap.md,
            borderTop: 1,
            borderColor: 'border.subtle',
            [WIDE]: {
              flexDirection: 'column',
              flexWrap: 'nowrap',
              alignItems: 'flex-start',
              justifyContent: 'center',
              pt: 0,
              pl: jtSpacing.gap.lg,
              borderTop: 0,
              borderLeft: 1,
              borderColor: 'border.subtle',
            },
          }}
        >
          <Box aria-live="polite" sx={{ minWidth: 0 }}>
            <Typography variant="eyebrow" component="p" sx={{ color: 'base.200' }}>
              {scenario ? 'In focus' : 'Showing'}
            </Typography>
            <Typography
              variant="tableValueStrong"
              component="p"
              sx={{ mt: 0.5, color: 'common.white' }}
            >
              {scenario ? (
                <>
                  {LEVEL_LABELS[scenario.level]} restoration,{' '}
                  <Box component="span" sx={{ color: focusColor }}>
                    prioritize {HABITAT_META[landscapeOf(scenario.priority)].label.toLowerCase()}
                  </Box>
                </>
              ) : (
                'All nine scenarios'
              )}
            </Typography>
          </Box>
          {scenario ? (
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: jtSpacing.gap.sm,
              }}
            >
              <Typography variant="body2" component="span" sx={{ color: 'base.100' }}>
                The other eight scenarios are
              </Typography>
              <Segmented
                label="The other eight scenarios are"
                value={others}
                options={OTHERS_OPTIONS}
                onChange={onOthersChange}
                dense
                nowrap
              />
              <ButtonBase
                onClick={onShowAll}
                sx={{
                  minHeight: 34,
                  px: 2,
                  border: 1,
                  borderColor: 'border.strong',
                  borderRadius: ranking.setToggle.radius,
                  '&:hover': { bgcolor: 'translucent.primaryGreen' },
                  '&.Mui-focusVisible': focusRing,
                }}
              >
                <Typography variant="body2" component="span" sx={{ color: 'common.white' }}>
                  Show all
                </Typography>
              </ButtonBase>
            </Box>
          ) : (
            <Typography
              variant="captionSmall"
              component="p"
              sx={{ flex: '1 1 16rem', color: 'base.200', [WIDE]: { flex: 'none' } }}
            >
              Pick a scenario here, or click any row in a chart, to follow one scenario through
              every chart.
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  )
}
