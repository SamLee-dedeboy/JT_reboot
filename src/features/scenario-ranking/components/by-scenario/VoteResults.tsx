import { Box, Button, ButtonBase, Stack, Typography, useMediaQuery } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { VOTE_PLACES_BOUNDS } from '@/map/cameras'
import type { MapBounds } from '@/map/cameras'
import { jtSpacing, navigation, ranking } from '@/theme'
import { Icon, Segmented } from '@/ui'
import { focusRing } from '@/ui/focusRing'
import { borderedPanelSx } from '@/ui/surfaceStyles'
import type { VoteBackend } from '../../model/voteBackend'
import { VOTE_POINTS, favorites, shareOfVotes } from '../../model/votes'
import type { VoteComment, VoteKey, VoteShares, VoteTally, VoteVoices } from '../../model/votes'
import { findZipcodes } from '../../model/zipcodePlaces'
import type { ZipcodePlace } from '../../model/zipcodePlaces'
import VotePlacesList from './VotePlacesList'
import VotePlacesMap from './VotePlacesMap'
import type { MapView } from './VotePlacesMap'
import Water from './Water'
import {
  BALLOT,
  RESULTS_MAP_ID,
  SCENARIO_NAME,
  everyonesParts,
  glassSx,
  leaderOf,
  namesOf,
  partsLabel,
  percent,
} from './voteDisplay'
import { placeUnit, placesAt, within } from './votePlaces'

const { vote } = ranking
const { places: layout, results } = vote

type Area = 'delta' | 'statewide'

const AREA_LABEL: Record<Area, string> = {
  delta: 'Delta',
  statewide: 'Statewide',
}

const AREAS: readonly Area[] = ['delta', 'statewide']

/** How far in the list reads before the map is ready: every town on its own. */
const BEFORE_MAP: MapView = { zoom: 22, bounds: VOTE_PLACES_BOUNDS.delta }

/** The results key: what the solid water and the dashed line mean. */
function ResultsKey() {
  return (
    <Stack
      direction="row"
      aria-hidden
      useFlexGap
      spacing={jtSpacing.gap.lg}
      sx={{ flexWrap: 'wrap', alignItems: 'center' }}
    >
      <Stack direction="row" spacing={jtSpacing.gap.xs} sx={{ alignItems: 'center' }}>
        <Box
          sx={{
            width: vote.legend.swatchWidth,
            height: vote.legend.swatchHeight,
            borderRadius: 0.5,
            bgcolor: 'salinity.teal',
          }}
        />
        <Typography variant="captionSmall" component="span">
          Everyone’s water
        </Typography>
      </Stack>
      <Stack direction="row" spacing={jtSpacing.gap.xs} sx={{ alignItems: 'center' }}>
        <Box
          sx={{
            width: vote.legend.lineWidth,
            borderTop: vote.marker.width,
            borderTopStyle: vote.marker.style,
            borderColor: 'common.white',
          }}
        />
        <Typography variant="captionSmall" component="span">
          Your pour
        </Typography>
      </Stack>
    </Stack>
  )
}

/** This visitor's own pour, as a dashed line across the public water. */
function YourPour({ parts }: { parts: number }) {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        insetInline: 0,
        bottom: `${Math.min(parts / VOTE_POINTS, 0.98) * 100}%`,
        borderTop: vote.marker.width,
        borderTopStyle: vote.marker.style,
        borderColor: 'common.white',
      }}
    >
      <Typography
        variant="chartLabel"
        component="span"
        sx={{
          position: 'absolute',
          left: (theme) => theme.spacing(jtSpacing.gap.xs),
          // Over the line, unless the line sits near the rim: then under it.
          ...(parts / VOTE_POINTS > vote.markerLabelFlip
            ? { top: (theme) => theme.spacing(0.5) }
            : { bottom: (theme) => theme.spacing(0.5) }),
          px: 0.75,
          borderRadius: 1,
          bgcolor: 'translucent.800',
          color: 'common.white',
          whiteSpace: 'nowrap',
        }}
      >
        You: {parts}
      </Typography>
    </Box>
  )
}

/**
 * One future's share of everyone's water: green for the one with the most. Picking it shows
 * that future on the map below, and outlines it here.
 */
function ResultTank({
  scenario,
  tally,
  mine,
  leads,
  selected,
  onSelect,
}: {
  scenario: VoteKey
  tally: VoteTally | null
  /** This visitor's parts. */
  mine: number
  /** It has the most water so far. */
  leads: boolean
  selected: boolean
  onSelect: () => void
}) {
  const name = SCENARIO_NAME[scenario]
  const share = tally ? shareOfVotes(tally, scenario) : 0
  const people = tally?.voters?.[scenario]
  const water = leads ? 'primary.main' : 'salinity.teal'
  return (
    <ButtonBase
      aria-pressed={selected}
      onClick={onSelect}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        textAlign: 'left',
        gap: jtSpacing.gap.xs,
        width: '100%',
        height: '100%',
        p: jtSpacing.gap.xs,
        border: results.tileBorder,
        borderStyle: 'solid',
        borderColor: selected ? 'common.white' : leads ? 'primary.main' : 'border.default',
        borderRadius: 2,
        bgcolor: leads ? 'translucent.primaryGreen' : 'surface',
        '&:hover': { borderColor: 'common.white' },
        '&.Mui-focusVisible': focusRing,
      }}
    >
      {/* The name takes the spare height, so the tanks in a row line up. */}
      <Typography variant="body2" component="span" sx={{ color: 'common.white', flexGrow: 1 }}>
        {name}
      </Typography>
      <Stack
        component="span"
        direction="row"
        useFlexGap
        sx={{
          flexWrap: 'wrap',
          columnGap: jtSpacing.gap.xs,
          rowGap: 0.5,
          justifyContent: 'space-between',
          alignItems: 'baseline',
        }}
      >
        <Typography variant="numberScore" component="span" sx={{ color: water }}>
          {tally ? percent(share) : '–'}
        </Typography>
        {leads && (
          <Typography
            variant="chipLabel"
            component="span"
            sx={{ color: 'primary.main', whiteSpace: 'nowrap' }}
          >
            Most water
          </Typography>
        )}
      </Stack>
      <Box
        component="span"
        sx={{
          ...glassSx,
          display: 'block',
          width: '100%',
          height: results.tankHeight,
          borderRadius: vote.tank.radius,
        }}
      >
        <Water fill={share} seconds={vote.motion.riseSeconds} color={water} />
        {mine > 0 && <YourPour parts={mine} />}
      </Box>
      <Typography variant="captionSmall" component="span">
        {tally ? partsLabel(everyonesParts(tally, scenario)) : 'Loading…'}
        {tally && people !== undefined && (
          <Box component="span" sx={{ display: 'block' }}>
            {people} of {tally.count} people
          </Box>
        )}
      </Typography>
    </ButtonBase>
  )
}

/** One comment, then who left it: where they live and where their own water went. */
function Comment({ comment, place }: { comment: VoteComment; place?: ZipcodePlace }) {
  return (
    <Stack
      component="li"
      spacing={jtSpacing.gap.sm}
      sx={{ py: jtSpacing.gap.md, borderTop: 1, borderColor: 'border.subtle' }}
    >
      <Typography
        variant="body2"
        component="p"
        sx={{ color: 'common.white', overflowWrap: 'anywhere' }}
      >
        {comment.comment}
      </Typography>
      <Typography variant="captionSmall" component="p">
        Someone{' '}
        {place && (
          <>
            in{' '}
            <Box component="span" sx={{ color: 'common.white' }}>
              {place.name}
            </Box>{' '}
          </>
        )}
        gave their most water to{' '}
        <Typography variant="chipLabel" component="span" sx={{ color: 'common.white' }}>
          {namesOf(favorites(comment.shares))}
        </Typography>
      </Typography>
    </Stack>
  )
}

/** What the circles on the map mean. */
function MapKey({ scenario, shared }: { scenario: VoteKey | null; shared: string }) {
  const swatch = { width: vote.places.keyCircle, height: vote.places.keyCircle, flexShrink: 0 }
  const item = { alignItems: 'center' }
  return (
    <Stack
      direction="row"
      useFlexGap
      sx={{ flexWrap: 'wrap', columnGap: jtSpacing.gap.lg, rowGap: jtSpacing.gap.xs }}
    >
      {scenario && (
        <>
          <Stack direction="row" spacing={jtSpacing.gap.xs} sx={item}>
            <Box aria-hidden sx={{ ...swatch, borderRadius: '50%', bgcolor: 'primary.main' }} />
            <Typography variant="captionSmall" component="span">
              {SCENARIO_NAME[scenario]} got the most water
            </Typography>
          </Stack>
          <Stack direction="row" spacing={jtSpacing.gap.xs} sx={item}>
            <Box
              aria-hidden
              sx={{
                ...swatch,
                boxSizing: 'border-box',
                border: vote.glassWidth,
                borderStyle: 'solid',
                borderColor: 'salinity.teal',
                borderRadius: '50%',
              }}
            />
            <Typography variant="captionSmall" component="span">
              Another future did
            </Typography>
          </Stack>
        </>
      )}
      <Stack direction="row" spacing={jtSpacing.gap.xs} sx={item}>
        <Icon name="person" size={vote.places.keyCircle} />
        <Typography variant="captionSmall" component="span">
          People who voted; a larger circle means more
        </Typography>
      </Stack>
      <Typography variant="captionSmall" component="p">
        {shared}
      </Typography>
    </Stack>
  )
}

/**
 * After voting. The results panel holds the six tanks of everyone's water over a map that
 * answers two questions: where a future is favored (pick a tank) and what a place favors (pick
 * its circle). It opens on the future with the most water. From lg the visitor's own vote and
 * what people said fill the column beside it; below lg they stack: vote, results, comments.
 * The map and the comments come from voters who chose to share a zipcode or a comment.
 */
export default function VoteResults({
  summary,
  backend,
  sent,
  tally,
}: {
  /** This visitor's own vote: the top of the left column. */
  summary: ReactNode
  backend: VoteBackend
  sent: VoteShares
  tally: VoteTally | null
}) {
  const phone = useMediaQuery(useTheme().breakpoints.down('sm'))
  const [voices, setVoices] = useState<VoteVoices | null>(null)
  const [found, setFound] = useState<Record<string, ZipcodePlace>>({})
  const [failed, setFailed] = useState(false)
  /** The future the visitor picked; until they do, the map shows the one with the most water. */
  const [scenario, setScenario] = useState<VoteKey | null>(null)
  /** The place or region picked: it takes the future's turn on the map and in the comments. */
  const [placeId, setPlaceId] = useState<string | null>(null)
  /** The view the map was last sent to; null once the visitor has moved it themselves. */
  const [area, setArea] = useState<Area | null>('delta')
  const [target, setTarget] = useState<MapBounds>(VOTE_PLACES_BOUNDS.delta)
  /** The zoom as it changes, which the circles follow, and the view at rest, for the list. */
  const [zoom, setZoom] = useState(BEFORE_MAP.zoom)
  const [view, setView] = useState(BEFORE_MAP)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    void (async () => {
      try {
        const loaded = await backend.loadVoices()
        if (signal.aborted) return
        setVoices(loaded)
        const places = await findZipcodes(
          [...loaded.zipcodes, ...(loaded.comments ?? [])].flatMap((item) => item.zipcode ?? []),
          signal,
        )
        if (!signal.aborted) setFound(places)
      } catch {
        if (!signal.aborted) setFailed(true)
      }
    })()
    return () => controller.abort()
  }, [backend])

  const { merge } = layout.circle[phone ? 'phone' : 'wide']
  const zipcodes = voices?.zipcodes
  const places = useMemo(
    () => placesAt(zipcodes ?? [], found, zoom, merge),
    [found, merge, zipcodes, zoom],
  )
  const settled = useMemo(
    () => placesAt(zipcodes ?? [], found, view.zoom, merge),
    [found, merge, view.zoom, zipcodes],
  )

  const leader = tally && leaderOf(tally)
  const shown = scenario ?? leader
  const unit = placeUnit(view.zoom)
  const picked = settled.find((place) => place.id === placeId)

  const pickScenario = (key: VoteKey | null) => {
    setScenario(key)
    setPlaceId(null)
    setShowAll(false)
  }
  const pickPlace = (id: string | null) => {
    setPlaceId(id)
    setShowAll(false)
  }

  // A new array each time, so the map goes back even to the view it was last sent to.
  const goTo = (next: Area | null, [southWest, northEast]: MapBounds) => {
    setArea(next)
    setTarget([southWest, northEast])
    pickPlace(null)
  }
  const onMove = useCallback(() => setArea(null), [])

  const comments = (voices?.comments ?? []).filter((comment) => {
    if (picked) return comment.zipcode !== undefined && picked.zipcodes.includes(comment.zipcode)
    return !scenario || favorites(comment.shares).includes(scenario)
  })
  const shared = (voices?.zipcodes ?? []).reduce((sum, item) => sum + item.tally.count, 0)

  const commentsLine = [
    comments.length === 0
      ? 'No comments yet'
      : `${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}`,
    picked
      ? ` from ${picked.inSentence}`
      : scenario
        ? `, most water to ${SCENARIO_NAME[scenario]}`
        : '',
  ].join('')

  const sharedLine = failed
    ? 'The map can’t place zipcodes right now.'
    : voices
      ? `${shared.toLocaleString()} of ${Math.max(tally?.count ?? 0, shared).toLocaleString()} people shared their zipcode`
      : 'Loading zipcodes…'

  const list = shown && settled.length > 0 && (
    <VotePlacesList
      places={settled.filter((place) => within(view.bounds, place))}
      scenario={shown}
      leader={leader}
      picked={picked}
      unit={unit}
      onPlace={pickPlace}
      onScenario={pickScenario}
      onZoom={(bounds) => goTo(null, bounds)}
    />
  )

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: vote.layout,
        gridTemplateAreas: results.areas,
        gridTemplateRows: results.rows,
        gap: jtSpacing.gap.lg,
      }}
    >
      <Box
        component="aside"
        aria-label="Your vote"
        sx={{ ...borderedPanelSx, gridArea: 'summary', borderRadius: 2, minWidth: 0 }}
      >
        {summary}
      </Box>

      <Stack
        component="section"
        aria-label="Everyone’s water"
        spacing={jtSpacing.gap.md}
        sx={{ ...borderedPanelSx, gridArea: 'results', borderRadius: 2, minWidth: 0 }}
      >
        <Stack
          direction="row"
          useFlexGap
          spacing={jtSpacing.gap.sm}
          sx={{ flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <Typography variant="h5" component="h3">
            Everyone’s water
          </Typography>
          <ResultsKey />
        </Stack>

        <Box
          component="ul"
          sx={{
            display: 'grid',
            gridTemplateColumns: results.tileColumns,
            gap: jtSpacing.gap.sm,
            m: 0,
            p: 0,
            listStyle: 'none',
          }}
        >
          {BALLOT.map((key) => (
            <Box component="li" key={key} sx={{ minWidth: 0 }}>
              <ResultTank
                scenario={key}
                tally={tally}
                mine={Math.round(sent[key] * VOTE_POINTS)}
                leads={leader === key}
                selected={!picked && shown === key}
                onSelect={() => pickScenario(key)}
              />
            </Box>
          ))}
        </Box>

        {failed && !voices ? (
          <Typography variant="body2" component="p" role="alert">
            Results by place are unavailable right now.
          </Typography>
        ) : (
          <Stack
            id={RESULTS_MAP_ID}
            spacing={jtSpacing.gap.sm}
            sx={{
              scrollMarginTop: `${navigation.barHeight.md}px`,
              pt: jtSpacing.gap.md,
              borderTop: 1,
              borderColor: 'border.subtle',
            }}
          >
            <Stack
              direction="row"
              useFlexGap
              spacing={jtSpacing.gap.sm}
              sx={{ flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}
            >
              {/* The text wraps before it pushes the switch onto a line of its own. */}
              <Box sx={{ flexGrow: 1, flexBasis: { xs: '100%', sm: 0 } }}>
                <Typography variant="h5" component="h3" aria-live="polite">
                  {picked
                    ? `What ${picked.inSentence} favors`
                    : shown
                      ? `Where ${SCENARIO_NAME[shown]} is favored`
                      : 'Which future is favored where'}
                </Typography>
                <Typography variant="captionSmall" component="p" sx={{ mt: 0.5 }}>
                  Pick a future above, or a {unit} on the map.
                  {unit === 'region' && ' Zoom in to split regions into places.'}
                </Typography>
              </Box>
              <Segmented
                label="Map view"
                value={area}
                options={AREAS.map((value) => ({ value, label: AREA_LABEL[value] }))}
                onChange={(next) =>
                  goTo(
                    next,
                    VOTE_PLACES_BOUNDS[phone && next === 'statewide' ? 'statewidePhone' : next],
                  )
                }
                dense
              />
            </Stack>
            <VotePlacesMap
              places={places}
              scenario={picked ? null : shown}
              bounds={target}
              selected={picked?.id ?? null}
              onSelect={pickPlace}
              onZoom={setZoom}
              onSettle={setView}
              onMove={onMove}
            >
              {list}
            </VotePlacesMap>
            <MapKey scenario={picked ? null : shown} shared={sharedLine} />
          </Stack>
        )}
      </Stack>

      <Box sx={{ gridArea: 'comments', position: 'relative', minWidth: 0 }}>
        <Stack
          component="section"
          aria-label="What people said"
          spacing={jtSpacing.gap.sm}
          // At lg the panel fills the column beside the results, and its list scrolls inside it.
          sx={{
            ...borderedPanelSx,
            borderRadius: 2,
            position: { lg: 'absolute' },
            inset: { lg: 0 },
          }}
        >
          <Stack
            direction="row"
            spacing={jtSpacing.gap.sm}
            sx={{ justifyContent: 'space-between', alignItems: 'center' }}
          >
            <Typography variant="h5" component="h3">
              What people said
            </Typography>
            {(scenario || picked) && (
              <Button
                variant="text"
                onClick={() => pickScenario(null)}
                sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
              >
                Show all
              </Button>
            )}
          </Stack>
          <Typography variant="captionSmall" component="p" aria-live="polite">
            {voices
              ? voices.comments
                ? commentsLine
                : 'Comments are unavailable right now.'
              : failed
                ? 'Comments are unavailable right now.'
                : 'Loading comments…'}
          </Typography>
          <Box
            component="ul"
            // Beside the results the list scrolls in its own box, so it needs to take focus.
            tabIndex={0}
            aria-label="Comments"
            sx={{
              m: 0,
              p: 0,
              listStyle: 'none',
              flex: { lg: 1 },
              minHeight: 0,
              overflowY: { lg: 'auto' },
              pr: { lg: jtSpacing.gap.sm },
              scrollbarWidth: 'thin',
              '&:focus-visible': focusRing,
              // Under the results there is no box to scroll: the rest wait for "Show all".
              ...(!showAll && {
                [`& > li:nth-of-type(n + ${layout.commentsFirst + 1})`]: {
                  display: { xs: 'none', lg: 'flex' },
                },
              }),
            }}
          >
            {comments.map((comment) => (
              <Comment
                key={comment.id}
                comment={comment}
                place={comment.zipcode ? found[comment.zipcode] : undefined}
              />
            ))}
          </Box>
          {!showAll && comments.length > layout.commentsFirst && (
            <Button
              variant="outlined"
              color="inherit"
              onClick={() => setShowAll(true)}
              sx={{ display: { lg: 'none' }, borderColor: 'border.strong' }}
            >
              Show all {comments.length} comments
            </Button>
          )}
        </Stack>
      </Box>
    </Box>
  )
}
