import { Box, ButtonBase, Stack, Typography } from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import { motion, useReducedMotion } from 'framer-motion'
import { useState, type ReactNode } from 'react'
import { jtSpacing, ranking } from '@/theme'
import { TagChip } from '@/ui'
import { usePatternEvidence, type PatternEvidence } from './regionalPatternEvidence'
import { getRegionalTimelineContextPeriods } from './regionalTimelineContext'
import {
  datedEvents,
  datePosition,
  eventPlacement,
  timelineDomain,
  valueFormat,
} from './regionalTimeline'
import type { RegionalPattern, RegionalPlace } from './regionalSummaryData'
import { formatDateRange, utcDate } from './regionalDates'
import { WATER_YEAR_START } from '@/content/modelRuns'

interface RegionalStackedTimelineProps {
  scenarioSlug: string
  places: RegionalPlace[]
  provisional?: boolean
  /** Region highlighted on the map; its row is emphasized here. */
  focusedPlaceId: string | null
  onFocusPlace: (placeId: string) => void
}

const labelColumn = { xs: '104px', sm: '220px' }

const legendDirections = [
  { direction: 'saltier', label: 'Saltier' },
  { direction: 'fresher', label: 'Fresher' },
] as const

/** What a row of context periods is about, beside the periods' own name. */
const contextSubjects: Record<string, string> = {
  'Higher release': 'Shasta Dam',
  'Gates closed': 'Franks Tract gates',
  'Tunnel on': 'Tunnel',
  'Dry Season': 'Season',
}

/** Periods closer than this share of the axis share one label, since two would collide. */
const mergeLabelsWithin = 12

const bracketHeight = 5

const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })

/** A period's dates, by month where it runs whole months. */
function formatPeriod(start: string, end: string) {
  const [from, to] = [utcDate(start), utcDate(end)]
  const lastOfMonth = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth() + 1, 0)).getUTCDate()
  if (from.getUTCDate() !== 1 || to.getUTCDate() !== lastOfMonth) return formatDateRange(start, end)
  const [first, last] = [monthFormat.format(from), monthFormat.format(to)]
  const [firstYear, lastYear] = [from.getUTCFullYear(), to.getUTCFullYear()]
  if (firstYear !== lastYear) return `${first} ${firstYear}–${last} ${lastYear}`
  return first === last ? `${last} ${lastYear}` : `${first}–${last} ${lastYear}`
}

/** Periods sharing a label, naming a year they share only once. */
function joinPeriods(periods: string[]) {
  const year = periods[periods.length - 1].slice(-4)
  return periods
    .map((period, index) =>
      index < periods.length - 1 && period.endsWith(year)
        ? period.replace(/,? \d{4}$/, '')
        : period,
    )
    .join(' and ')
}

/** A label over a stretch of the axis, kept inside the axis near either end. */
function axisLabelSx(left: number, right: number) {
  const center = (left + right) / 2
  if (center < 15) return { left: `${left}%` }
  if (center > 80) return { right: `${100 - right}%`, textAlign: 'right' as const }
  return { left: `${center}%`, transform: 'translateX(-50%)', textAlign: 'center' as const }
}

/** A water year's shade on the band, lighter for wetter years, as on the simulation timelines. */
const waterYearTone = { wet: 'base.400', dry: 'base.500', critical: 'base.600' } as const

interface WaterYear {
  start: string
  end: string
  label: string
  shortLabel: string
  tone: keyof typeof waterYearTone
  /** Too thin to hold its name: labeled above the band's end instead. */
  labelOutside?: string
}

/** Water years as a band on the axis, with shorter names on phones; outflow runs on a later period. */
function waterYears(scenarioSlug: string): WaterYear[] {
  return timelineDomain(scenarioSlug).isOutflowComparison
    ? [
        {
          start: WATER_YEAR_START.critical2021,
          end: WATER_YEAR_START.critical2022,
          label: 'Critical 2021',
          shortLabel: 'Critical 2021',
          tone: 'critical',
        },
        {
          start: WATER_YEAR_START.critical2022,
          end: '2022-01-01',
          label: 'Critical 2022',
          shortLabel: '2022',
          tone: 'critical',
        },
      ]
    : [
        {
          start: WATER_YEAR_START.wet2019,
          end: WATER_YEAR_START.dry2020,
          label: 'Wet 2019',
          shortLabel: 'Wet',
          tone: 'wet',
        },
        {
          start: WATER_YEAR_START.dry2020,
          end: WATER_YEAR_START.critical2021,
          label: 'Dry 2020',
          shortLabel: 'Dry',
          tone: 'dry',
        },
        {
          start: WATER_YEAR_START.critical2021,
          end: '2020-11-29',
          label: 'Critical 2021',
          shortLabel: 'Critical',
          tone: 'critical',
          labelOutside: 'Critical 2021, Oct–Nov 2020',
        },
      ]
}

function signed(value: number, unit: string) {
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  return `${sign}${valueFormat.format(Math.abs(value))}${unit}`
}

const counted = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`

/**
 * The selected event in two rows: the average difference (percent first, its EC in brackets)
 * with the EC change noted beside it, then the date range with its qualifying days.
 */
function EventDetails({
  pattern,
  evidence,
}: {
  pattern: RegionalPattern
  evidence?: PatternEvidence
}) {
  const reduceMotion = useReducedMotion()
  const color = pattern.direction === 'fresher' ? 'salinity.teal' : 'salinity.pink'
  const ec = (value: number | null) => (value == null ? '—' : valueFormat.format(value))
  const stations = evidence?.stationEvidence.stationCount ?? pattern.stationCount
  const qualifyingDays = pattern.qualifyingDays ?? pattern.durationDays
  const ecDifference = pattern.differenceEc == null ? null : signed(pattern.differenceEc, ' µS/cm')

  const rows = [
    {
      label: 'Average difference',
      value:
        pattern.differencePct != null ? (
          <>
            <Typography variant="statValue" component="span" sx={{ color }}>
              {signed(pattern.differencePct, '%')}
            </Typography>
            {ecDifference ? (
              <Typography variant="body1" component="span" sx={{ ml: jtSpacing.gap.sm }}>
                ({ecDifference})
              </Typography>
            ) : null}
          </>
        ) : (
          <Typography variant="body1" component="span" sx={{ color }}>
            {ecDifference ?? 'Unavailable'}
          </Typography>
        ),
      note: `${ec(pattern.baselineEc)} → ${ec(pattern.scenarioEc)} µS/cm${
        stations == null ? '' : `, based on ${counted(stations, 'station')}`
      }`,
    },
    {
      label: 'Date range',
      value: (
        <Typography variant="statValue" component="span">
          {pattern.startDate && pattern.endDate
            ? formatDateRange(pattern.startDate, pattern.endDate)
            : '—'}
        </Typography>
      ),
      note: qualifyingDays == null ? null : counted(qualifyingDays, 'qualifying day'),
    },
  ]

  return (
    <Box
      component={motion.div}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.32, ease: 'easeOut' }}
    >
      <Typography variant="cardTitle" component="p" sx={{ mb: jtSpacing.gap.sm }}>
        {/* The place already heads the row above, so the title names only the change. */}
        {pattern.direction ? (
          <>
            <Box component="span" sx={{ color }}>
              {pattern.direction === 'fresher' ? 'Fresher' : 'Saltier'}
            </Box>{' '}
            than the baseline
          </>
        ) : (
          'Different from the baseline'
        )}
      </Typography>
      {/* Label, value, then the note: on one line from sm up, the note under the value on phones */}
      <Box
        component="dl"
        sx={{
          m: 0,
          display: 'grid',
          gridTemplateColumns: { xs: 'auto minmax(0, 1fr)', sm: 'auto auto minmax(0, 1fr)' },
          alignItems: 'baseline',
          columnGap: jtSpacing.gap.md,
          rowGap: jtSpacing.gap.xs,
        }}
      >
        {rows.map(({ label, value, note }) => (
          <Box key={label} sx={{ display: 'contents' }}>
            <Typography variant="columnHead" component="dt">
              {label}
            </Typography>
            <Box component="dd" sx={{ m: 0 }}>
              {value}
            </Box>
            <Typography
              variant="body2"
              component="dd"
              sx={{ m: 0, color: 'base.100', gridColumn: { xs: 2, sm: 'auto' } }}
            >
              {note}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

/**
 * Every region's salinity events stacked on one simulation timeline, with seasonal or
 * operational context annotated above and water years bracketed beneath. Only the event bars
 * are filled, since only they can be selected.
 */
export default function RegionalStackedTimeline({
  scenarioSlug,
  places,
  provisional = false,
  focusedPlaceId,
  onFocusPlace,
}: RegionalStackedTimelineProps) {
  const theme = useTheme()
  const reduceMotion = useReducedMotion()
  const evidence = usePatternEvidence()
  const domain = timelineDomain(scenarioSlug)
  const contextPeriods = getRegionalTimelineContextPeriods(scenarioSlug)
  const [selected, setSelected] = useState<{ pattern: RegionalPattern; placeId: string } | null>(
    null,
  )

  const directionColor = (direction: RegionalPattern['direction']) =>
    direction === 'fresher' ? theme.palette.salinity.teal : theme.palette.salinity.pink

  const contextName = contextPeriods.find(({ label }) => label)?.label ?? ''
  const contextLabels: { left: number; right: number; dates: string[] }[] = []
  for (const { startDate, endDate } of contextPeriods) {
    const left = datePosition(startDate, domain)
    const right = datePosition(endDate, domain)
    const dates = formatPeriod(startDate, endDate)
    const previous = contextLabels[contextLabels.length - 1]
    if (previous && left - previous.right < mergeLabelsWithin) {
      previous.right = right
      previous.dates.push(dates)
    } else {
      contextLabels.push({ left, right, dates: [dates] })
    }
  }
  const years = waterYears(scenarioSlug)
  const outsideLabel = years.find(({ labelOutside }) => labelOutside)?.labelOutside
  const guideEdges = contextPeriods.flatMap(({ startDate, endDate }) => [
    datePosition(startDate, domain),
    datePosition(endDate, domain),
  ])

  const rowLabel = (children: ReactNode, alignSelf: 'start' | 'center' | 'end') => (
    <Typography variant="columnHead" sx={{ alignSelf, pr: 1 }}>
      {children}
    </Typography>
  )

  const directions = legendDirections.filter(({ direction }) =>
    places.some((place) =>
      datedEvents(place).some((pattern) => (pattern.direction ?? 'saltier') === direction),
    ),
  )

  return (
    <Box>
      {/* Title, and the key to the bars */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: jtSpacing.gap.md,
          mb: jtSpacing.gap.sm,
        }}
      >
        <Stack
          direction="row"
          spacing={jtSpacing.gap.md}
          useFlexGap
          sx={{ flexWrap: 'wrap', alignItems: 'center' }}
        >
          <Typography variant="h3" component="h3">
            Salinity pattern timeline
          </Typography>
          {provisional ? <TagChip fill="primary.main" label="PROVISIONAL" /> : null}
        </Stack>
        {/* Phones only: from md the map's own key sits right above this timeline */}
        <Stack
          direction="row"
          spacing={jtSpacing.gap.md}
          sx={{ display: { xs: 'flex', md: 'none' } }}
        >
          {directions.map(({ direction, label }) => (
            <Stack
              key={direction}
              direction="row"
              spacing={jtSpacing.gap.xs}
              sx={{ alignItems: 'center' }}
            >
              <Box
                sx={{
                  width: ranking.legend.swatchWidth,
                  borderTop: ranking.legend.swatchHeight,
                  borderColor: directionColor(direction),
                }}
              />
              <Typography variant="body2">{label}</Typography>
            </Stack>
          ))}
        </Stack>
      </Box>

      <Typography variant="body2" sx={{ mb: jtSpacing.component.md, color: 'base.100' }}>
        Select a bar to see that event's details.
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: `${labelColumn.xs} minmax(0, 1fr)`,
            sm: `${labelColumn.sm} minmax(0, 1fr)`,
          },
        }}
      >
        {/* Seasonal or operational context, written out rather than drawn as bars */}
        {contextPeriods.length ? (
          <>
            {rowLabel(
              <>
                <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
                  {contextSubjects[contextName] ?? contextName}
                </Box>
                <Box component="span" sx={{ display: { md: 'none' } }}>
                  {contextName}
                </Box>
              </>,
              'end',
            )}
            <Box sx={{ position: 'relative', height: { xs: 14, md: 56 } }}>
              {contextLabels.map(({ left, right, dates }) => (
                <Box
                  key={left}
                  sx={{
                    ...axisLabelSx(left, right),
                    position: 'absolute',
                    top: 0,
                    display: { xs: 'none', md: 'block' },
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Typography
                    variant="captionSmall"
                    component="p"
                    sx={{ color: 'brand.primaryBlue' }}
                  >
                    {contextName}
                  </Typography>
                  <Typography variant="captionSmall" component="p">
                    {joinPeriods(dates)}
                  </Typography>
                </Box>
              ))}
              {contextPeriods.map(({ id, startDate, endDate }) => {
                const left = datePosition(startDate, domain)
                return (
                  <Box
                    key={id}
                    aria-hidden="true"
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      left: `${left}%`,
                      width: `${datePosition(endDate, domain) - left}%`,
                      height: bracketHeight,
                      border: 1,
                      borderBottom: 0,
                      borderColor: 'brand.primaryBlue',
                    }}
                  />
                )
              })}
            </Box>
          </>
        ) : null}

        {/* One event track per region */}
        {places.map((place) => {
          const focused = place.id === focusedPlaceId
          return (
            <Box key={place.id} sx={{ display: 'contents' }}>
              <ButtonBase
                onClick={() => onFocusPlace(place.id)}
                aria-pressed={focused}
                sx={{
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  py: 0.5,
                  pr: 1,
                  borderTop: 1,
                  borderTopColor: 'border.subtle',
                  color: focused ? 'primary.main' : 'common.white',
                  '&:hover, &.Mui-focusVisible': { color: 'primary.main' },
                }}
              >
                <Typography variant="body2" sx={{ color: 'inherit' }}>
                  {place.name}
                </Typography>
              </ButtonBase>
              <Box
                sx={{
                  position: 'relative',
                  minHeight: ranking.trackHeight,
                  borderTop: 1,
                  borderColor: 'border.subtle',
                  bgcolor: focused ? 'translucent.100' : 'transparent',
                }}
              >
                {/* Where each context period starts and ends */}
                {guideEdges.map((edge, index) => (
                  <Box
                    key={index}
                    aria-hidden="true"
                    sx={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: `${edge}%`,
                      borderLeft: '1px dashed',
                      borderColor: 'translucent.primaryBlueStrong',
                      pointerEvents: 'none',
                    }}
                  />
                ))}
                {/* Each new water year */}
                {years.slice(1).map(({ start }) => (
                  <Box
                    key={start}
                    aria-hidden="true"
                    sx={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: `${datePosition(start, domain)}%`,
                      borderLeft: 1,
                      borderColor: 'border.strong',
                      pointerEvents: 'none',
                    }}
                  />
                ))}
                {datedEvents(place).map((pattern) => {
                  const placement = eventPlacement(pattern, domain)
                  const color = directionColor(pattern.direction)
                  const active = selected?.pattern.id === pattern.id
                  return (
                    <ButtonBase
                      key={pattern.id}
                      component={motion.button}
                      nativeButton
                      aria-pressed={active}
                      aria-label={`${place.name}: ${pattern.direction ?? 'changed'}${pattern.startDate && pattern.endDate ? `, ${formatDateRange(pattern.startDate, pattern.endDate)}` : ''}`}
                      onClick={() => {
                        // Selecting the open bar again closes its details
                        if (active) {
                          setSelected(null)
                          return
                        }
                        setSelected({ pattern, placeId: place.id })
                        onFocusPlace(place.id)
                      }}
                      initial={reduceMotion ? false : { opacity: 0, scaleX: 0 }}
                      animate={{ opacity: 1, scaleX: 1 }}
                      transition={{ duration: reduceMotion ? 0 : 0.5, ease: 'easeOut' }}
                      sx={{
                        position: 'absolute',
                        left: `${placement.left}%`,
                        width: `${placement.width}%`,
                        minWidth: 10,
                        top: '50%',
                        mt: `${-ranking.bar.height / 2}px`,
                        height: ranking.bar.height,
                        zIndex: 1,
                        bgcolor: color,
                        transformOrigin: 'left center',
                        boxShadow: active ? `0 0 10px 3px ${alpha(color, 0.72)}` : 'none',
                        outline: active ? `2px solid ${theme.palette.common.white}` : 'none',
                        '&:hover, &.Mui-focusVisible': {
                          boxShadow: `0 0 10px 3px ${alpha(color, 0.72)}`,
                        },
                      }}
                    />
                  )
                })}
              </Box>
              {/* The selected event opens under its own row */}
              {selected && selected.placeId === place.id ? (
                <Box
                  sx={{
                    gridColumn: '1 / -1',
                    py: jtSpacing.gap.md,
                    px: jtSpacing.gap.md,
                    borderTop: 1,
                    borderColor: 'border.subtle',
                    bgcolor: 'translucent.100',
                  }}
                >
                  <EventDetails
                    key={selected.pattern.id}
                    pattern={selected.pattern}
                    evidence={evidence?.patterns[selected.pattern.id]}
                  />
                </Box>
              ) : null}
            </Box>
          )
        })}

        {/* Water years as one shaded band sitting on the axis, as on the simulation timelines */}
        {outsideLabel ? (
          <>
            <Box />
            <Typography
              variant="captionSmall"
              sx={{ justifySelf: 'end', mt: jtSpacing.gap.sm, mb: 0.5, whiteSpace: 'nowrap' }}
            >
              {outsideLabel}
            </Typography>
          </>
        ) : null}
        {rowLabel('Water year', 'center')}
        <Box
          sx={{
            position: 'relative',
            height: (theme) => theme.spacing(5),
            mt: outsideLabel ? 0 : jtSpacing.gap.sm,
          }}
        >
          {years.map(({ start, end, label, shortLabel, tone, labelOutside }, index) => {
            const left = datePosition(start, domain)
            const right = datePosition(end, domain)
            return (
              <Box
                key={start}
                sx={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${left}%`,
                  width: `${right - left}%`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  bgcolor: waterYearTone[tone],
                  borderLeft: index ? 2 : 0,
                  borderColor: 'base.800',
                }}
              >
                {labelOutside ? null : (
                  <Typography variant="meta" sx={{ color: 'common.white', whiteSpace: 'nowrap' }}>
                    <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
                      {label}
                    </Box>
                    <Box component="span" sx={{ display: { md: 'none' } }}>
                      {shortLabel}
                    </Box>
                  </Typography>
                )}
              </Box>
            )
          })}
        </Box>

        {/* Simulation axis */}
        <Box />
        <Box sx={{ position: 'relative', height: 34 }}>
          <Box
            sx={{
              position: 'absolute',
              inset: '0 0 auto 0',
              borderTop: 1,
              borderColor: 'base.300',
            }}
          />
          {domain.ticks.map(([date, label], index) => (
            <Box
              key={date}
              sx={{
                position: 'absolute',
                top: 0,
                left: `${datePosition(date, domain)}%`,
                transform: index === 0 ? 'none' : 'translateX(-50%)',
                textAlign: index === 0 ? 'left' : 'center',
              }}
            >
              <Box
                sx={{
                  width: '1px',
                  height: 6,
                  bgcolor: 'base.300',
                  mx: index === 0 ? 0 : 'auto',
                }}
              />
              <Typography
                variant="captionSmall"
                sx={{
                  whiteSpace: 'nowrap',
                  // Quarter labels collide: keep every other one, and only the ends on phones.
                  display: {
                    xs: index === 0 || index === domain.ticks.length - 1 ? 'block' : 'none',
                    sm: index % 2 === 0 || index === domain.ticks.length - 1 ? 'block' : 'none',
                  },
                }}
              >
                {label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  )
}
