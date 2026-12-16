import AddRoundedIcon from '@mui/icons-material/AddRounded'
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded'
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded'
import { Box, Button, ButtonBase, Stack, Typography } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { adaptationScenarios, baseline } from '@/content/scenarios'
import { scenarioSlug } from '@/content/names'
import { jtSpacing, navigation, ranking } from '@/theme'
import { ActionButton, TextLink } from '@/ui'
import { textLinkSx } from '@/ui/actionStyles'
import { focusRing } from '@/ui/focusRing'
import { borderedPanelSx, raisedCardSx } from '@/ui/surfaceStyles'
import { assetUrl } from '@/utils/baseUrl'
import { TEAMS } from '../../model/teams'
import { voteBackend } from '../../model/voteBackend'
import { VOTE_POINTS, emptyAllocation, isZipcode, pointsUsed, toShares } from '../../model/votes'
import type { Allocation, VoteDetails, VoteKey, VoteShares, VoteTally } from '../../model/votes'
import PartsRow from './PartsRow'
import RankingSection from './RankingSection'
import VoteDetailsFields from './VoteDetailsFields'
import VoteResults from './VoteResults'
import Water from './Water'
import { useStickyTop } from './useStickyTop'
import {
  BALLOT,
  RESULTS_MAP_ID,
  SCENARIO_NAME,
  ZIPCODE_FIELD_ID,
  everyonesParts,
  glassSx,
  leaderOf,
  partsLabel,
} from './voteDisplay'

// The public vote as a jar of fresh water: ten parts a visitor pours into one tank per
// future, then sends. Each future is one ballot card (its photo, story and tank). Sending
// shows everyone's water in the same tanks, with the visitor's own pour marked, and turns the
// jar panel into a summary. One jar per visitor: a sent vote is final.

/** This browser's vote, kept so a visitor sees the result instead of a full jar. */
const STORAGE_KEY = 'jt.scenarioVote.v1'

const { vote } = ranking

const storyBySlug = Object.fromEntries(
  [baseline, ...adaptationScenarios].map((story) => [story.slug, story]),
)

/** Business as Usual has no story page in the vote, so its card's link stays disabled. */
const NO_STORY: ReadonlySet<VoteKey> = new Set<VoteKey>(['bau'])

/** The ranking's criteria in a sentence: "Ecology, …, and Economy". */
const CRITERIA = new Intl.ListFormat('en', { type: 'conjunction' }).format(
  TEAMS.map((team) => team.name),
)

interface SentVote {
  shares: VoteShares
}

function readStoredVote(): SentVote | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored ? (JSON.parse(stored) as SentVote) : null
  } catch {
    return null
  }
}

/** One part more or less for a scenario, never below 0 or past the jar. */
function step(allocation: Allocation, key: VoteKey, delta: 1 | -1): Allocation {
  const next = allocation[key] + delta
  if (next < 0 || (delta > 0 && pointsUsed(allocation) >= VOTE_POINTS)) return allocation
  return { ...allocation, [key]: next }
}

/** A tank's reading above its glass: its parts. */
function TankReading({ parts }: { parts: number }) {
  return (
    <Stack direction="row" useFlexGap spacing={jtSpacing.gap.xs} sx={{ alignItems: 'baseline' }}>
      <Typography variant="numberScore" component="span" sx={{ color: 'common.white' }}>
        {parts}
      </Typography>
      <Typography variant="captionSmall" component="span">
        {parts === 1 ? 'part' : 'parts'}
      </Typography>
    </Stack>
  )
}

/** The jar drawn as glass: a neck over a rounded body, the water left inside. */
function Jar({ left }: { left: number }) {
  return (
    <Box aria-hidden sx={{ flexShrink: 0 }}>
      <Box
        sx={{
          width: vote.neck.width,
          height: vote.neck.height,
          mx: 'auto',
          boxSizing: 'border-box',
          border: vote.glassWidth,
          borderStyle: 'solid',
          borderColor: vote.glass,
          borderBottom: 0,
          borderRadius: vote.neck.radius,
        }}
      />
      <Box
        sx={{
          ...glassSx,
          width: vote.jar.width,
          height: vote.jar.height,
          borderRadius: vote.jar.radius,
        }}
      >
        <Water fill={left / VOTE_POINTS} seconds={vote.motion.drainSeconds} />
      </Box>
    </Box>
  )
}

/**
 * The jar while pouring: the water left, the count, the optional fields and the two actions. Spanning the top
 * (sm to lg) it lies in a row, the jar beside its controls; in its own column it stacks.
 */
function JarPanel({
  left,
  status,
  details,
  zipcodeError,
  onDetails,
  onZipcodeBlur,
  onSend,
  onReset,
}: {
  left: number
  status: 'idle' | 'sending' | 'error'
  details: VoteDetails
  zipcodeError: boolean
  onDetails: (details: VoteDetails) => void
  onZipcodeBlur: () => void
  onSend: () => void
  onReset: () => void
}) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row', lg: 'column' }}
      spacing={jtSpacing.gap.lg}
      sx={{ alignItems: { xs: 'center', sm: 'flex-start', lg: 'stretch' } }}
    >
      <Stack spacing={jtSpacing.gap.md} sx={{ alignItems: 'center' }}>
        <Typography
          variant="h5"
          component="h3"
          sx={{ alignSelf: { xs: 'center', lg: 'flex-start' } }}
        >
          Your jar
        </Typography>
        <Jar left={left} />
      </Stack>
      <Stack
        spacing={jtSpacing.gap.md}
        sx={{
          flex: 1,
          minWidth: 0,
          width: '100%',
          maxWidth: { sm: vote.controlsMaxWidth, lg: 'none' },
        }}
      >
        <Stack
          direction="row"
          spacing={jtSpacing.gap.xs}
          sx={{
            alignItems: 'baseline',
            justifyContent: { xs: 'center', sm: 'flex-start', lg: 'center' },
          }}
          aria-live="polite"
        >
          <Typography variant="statNumber" component="p" sx={{ color: 'salinity.teal' }}>
            {left}
          </Typography>
          <Typography variant="body2" component="p">
            of {VOTE_POINTS} parts left
          </Typography>
        </Stack>
        <VoteDetailsFields
          details={details}
          zipcodeError={zipcodeError}
          onChange={onDetails}
          onZipcodeBlur={onZipcodeBlur}
        />
        <Stack spacing={jtSpacing.gap.xs}>
          <Button
            variant="contained"
            fullWidth
            disabled={left !== 0 || status === 'sending'}
            onClick={onSend}
          >
            {status === 'sending' ? 'Sending…' : 'Send your water'}
          </Button>
          <Button
            variant="outlined"
            color="inherit"
            fullWidth
            disabled={left === VOTE_POINTS}
            onClick={onReset}
            sx={{ borderColor: 'border.strong' }}
          >
            Start over
          </Button>
        </Stack>
        <Typography variant="captionProse" component="p" sx={{ color: 'base.100' }}>
          {left === 0
            ? 'Your jar is empty. Ready to send?'
            : `Your jar holds ${VOTE_POINTS} parts. Tap a tank or + to pour one part. Start over takes all your water back.`}
        </Typography>
        <Typography
          variant="captionProse"
          component="p"
          sx={{
            pt: jtSpacing.gap.sm,
            borderTop: 1,
            borderColor: 'border.subtle',
            color: 'base.100',
          }}
        >
          One jar per visitor. Once sent, your water stays where you poured it.
        </Typography>
      </Stack>
    </Stack>
  )
}

/** "Your water is in": it breaks only after "water", never inside a phrase. */
function SentTitle() {
  return (
    <Stack direction="row" spacing={jtSpacing.gap.xs} sx={{ alignItems: 'center' }}>
      <CheckCircleOutlineRoundedIcon
        aria-hidden
        sx={{ color: 'primary.main', width: vote.checkIcon, height: vote.checkIcon, flexShrink: 0 }}
      />
      <Typography variant="cardHeading" component="h3">
        <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
          Your water
        </Box>{' '}
        <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
          is in
        </Box>
      </Typography>
    </Stack>
  )
}

/**
 * After sending: the visitor's split, everyone's count, and where to go next. Spanning the
 * top (sm to lg), the split and everyone's count sit side by side.
 */
function SentPanel({
  sent,
  tally,
  failed,
  demo,
}: {
  sent: VoteShares
  tally: VoteTally | null
  failed: boolean
  demo: boolean
}) {
  const split = BALLOT.filter((key) => sent[key] > 0)
  const leader = tally && leaderOf(tally)

  return (
    <Stack spacing={jtSpacing.gap.lg}>
      <SentTitle />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: vote.sentColumns,
          gap: jtSpacing.gap.lg,
        }}
      >
        <Stack spacing={jtSpacing.gap.sm}>
          <Typography variant="h5" component="h4">
            How you split your jar
          </Typography>
          <Stack component="ul" spacing={jtSpacing.gap.sm} sx={{ m: 0, p: 0, listStyle: 'none' }}>
            {split.map((key) => (
              <li key={key}>
                <PartsRow
                  name={SCENARIO_NAME[key]}
                  parts={Math.round(sent[key] * VOTE_POINTS)}
                  fill={sent[key]}
                />
              </li>
            ))}
          </Stack>
        </Stack>

        <Stack
          spacing={jtSpacing.gap.sm}
          aria-live="polite"
          sx={{
            borderColor: 'border.subtle',
            borderTop: { xs: 1, sm: 0, lg: 1 },
            borderLeft: { xs: 0, sm: 1, lg: 0 },
            pt: { xs: jtSpacing.gap.lg, sm: 0, lg: jtSpacing.gap.lg },
            pl: { xs: 0, sm: jtSpacing.gap.lg, lg: 0 },
          }}
        >
          <Stack
            direction="row"
            spacing={jtSpacing.gap.xs}
            sx={{ justifyContent: 'space-between', alignItems: 'center' }}
          >
            <Typography variant="h5" component="h4">
              Everyone so far
            </Typography>
            {demo && (
              <Box
                component="span"
                sx={{
                  px: 1.25,
                  py: 0.25,
                  borderRadius: 999,
                  bgcolor: 'translucent.primaryGreen',
                  color: 'primary.main',
                  typography: 'chipLabel',
                }}
              >
                Demo
              </Box>
            )}
          </Stack>
          {failed ? (
            <Typography variant="body2" component="p">
              Live results are unavailable right now.
            </Typography>
          ) : tally ? (
            <>
              <Stack direction="row" spacing={jtSpacing.gap.xs} sx={{ alignItems: 'baseline' }}>
                <Typography variant="statNumber" component="p" sx={{ color: 'salinity.teal' }}>
                  {tally.count.toLocaleString()}
                </Typography>
                <Typography variant="body2" component="p">
                  {tally.count === 1 ? 'jar poured' : 'jars poured'}
                </Typography>
              </Stack>
              {leader && (
                <Typography variant="body2" component="p">
                  Most water so far:{' '}
                  <Box component="span" sx={{ color: 'primary.main' }}>
                    {SCENARIO_NAME[leader]}
                  </Box>
                  , {partsLabel(everyonesParts(tally, leader))}
                </Typography>
              )}
            </>
          ) : (
            <Typography variant="body2" component="p">
              Loading everyone’s water…
            </Typography>
          )}
        </Stack>
      </Box>

      <Stack spacing={jtSpacing.gap.sm}>
        {/* Below lg the map is a screen or two further down, so this leads there. */}
        <Button
          variant="outlined"
          color="inherit"
          onClick={() => {
            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            document
              .getElementById(RESULTS_MAP_ID)
              ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
          }}
          sx={{ display: { lg: 'none' }, borderColor: 'border.strong' }}
        >
          See the map and comments
        </Button>
        <ActionButton label="See how they rank" href="/scenarios/ranking" sx={{ width: '100%' }} />
        <Typography variant="captionProse" component="p" sx={{ color: 'base.100' }}>
          One jar per visitor. Your vote is saved on this device.
        </Typography>
      </Stack>
    </Stack>
  )
}

/** Round-ended step button under a tank: − takes a part back, + pours one in. */
function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Button
      variant="outlined"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      sx={{ flex: 1, minWidth: 0, height: vote.stepButton.height }}
    >
      {children}
    </Button>
  )
}

/** One future on the ballot: its photo, name, summary and story link, then its tank. */
function BallotCard({
  scenario,
  poured,
  canPour,
  onStep,
}: {
  scenario: VoteKey
  /** This visitor's parts in the tank. */
  poured: number
  canPour: boolean
  onStep: (delta: 1 | -1) => void
}) {
  const name = SCENARIO_NAME[scenario]
  const story = storyBySlug[scenarioSlug(scenario)]

  const tankSx = {
    ...glassSx,
    display: 'block',
    width: '100%',
    height: vote.tank.height,
    borderRadius: vote.tank.radius,
  }

  return (
    <Box component="article" aria-labelledby={`vote-${scenario}`} sx={raisedCardSx}>
      <Box sx={{ aspectRatio: vote.imageRatio, overflow: 'hidden' }}>
        <Box
          component="img"
          className="raised-card-media"
          src={assetUrl(story.image)}
          alt=""
          loading="lazy"
          sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </Box>
      <Stack spacing={jtSpacing.gap.sm} sx={{ flex: 1, p: jtSpacing.component.md }}>
        <Typography id={`vote-${scenario}`} variant="cardHeading" component="h3">
          {name}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            // Side by side, every card keeps the same room so the story links line up.
            minHeight: { sm: `${vote.summaryLines}lh` },
          }}
        >
          {story.shortSummary ?? story.summary}
        </Typography>
        {NO_STORY.has(scenario) ? (
          <Box>
            <Button variant="text" disabled sx={textLinkSx}>
              Read the story
            </Button>
          </Box>
        ) : (
          <Box>
            <TextLink label="Read the story" href={`/scenarios/${story.slug}`} />
          </Box>
        )}
        <Box sx={{ flex: 1 }} />

        <TankReading parts={poured} />
        <ButtonBase
          aria-label={`Pour one part of your jar into ${name} (now ${partsLabel(poured)})`}
          disabled={!canPour}
          onClick={() => onStep(1)}
          sx={{
            ...tankSx,
            '&:hover': { borderColor: 'salinity.teal' },
            '&.Mui-focusVisible': { ...focusRing, borderColor: 'salinity.teal' },
          }}
        >
          <Water fill={poured / VOTE_POINTS} seconds={vote.motion.riseSeconds} />
        </ButtonBase>
        <Stack direction="row" spacing={jtSpacing.gap.xs} sx={{ alignItems: 'center' }}>
          <StepButton
            label={`Take one part back from ${name}`}
            disabled={poured === 0}
            onClick={() => onStep(-1)}
          >
            <RemoveRoundedIcon sx={{ width: 22, height: 22 }} />
          </StepButton>
          <StepButton
            label={`Pour one part of your jar into ${name}`}
            disabled={!canPour}
            onClick={() => onStep(1)}
          >
            <AddRoundedIcon sx={{ width: 22, height: 22 }} />
          </StepButton>
        </Stack>
      </Stack>
    </Box>
  )
}

/** "Have your say": pour a jar of water into the futures you favor, then see everyone's. */
export default function VoteSection() {
  const [sentVote, setSentVote] = useState<SentVote | null>(readStoredVote)
  const sent = sentVote?.shares ?? null
  const [allocation, setAllocation] = useState<Allocation>(emptyAllocation)
  const [details, setDetails] = useState<VoteDetails>({})
  const [zipcodeError, setZipcodeError] = useState(false)
  const panelRef = useRef<HTMLElement>(null)
  const ballotRef = useRef<HTMLDivElement>(null)
  const justSent = useRef(false)
  const stickyTop = useStickyTop(panelRef)
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle')
  const [tally, setTally] = useState<VoteTally | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(
    () =>
      voteBackend?.subscribe(
        (next) => {
          setTally(next)
          setFailed(false)
        },
        () => setFailed(true),
      ),
    [],
  )

  // The results replace a ballot several screens tall, so bring their top into view.
  useEffect(() => {
    if (!sentVote || !justSent.current) return
    justSent.current = false
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ballotRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [sentVote])

  // A production build with no vote project configured shows nothing.
  if (!voteBackend) return null
  const backend = voteBackend

  const left = VOTE_POINTS - pointsUsed(allocation)

  /** The zipcode may be left out, but not left half typed. */
  const zipcodeOk = !details.zipcode || isZipcode(details.zipcode)

  const send = async () => {
    if (left !== 0) return
    if (!zipcodeOk) {
      setZipcodeError(true)
      document.getElementById(ZIPCODE_FIELD_ID)?.focus()
      return
    }
    const shares = toShares(allocation)
    setStatus('sending')
    try {
      await backend.submit(shares, details)
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ shares, time: new Date().toISOString() }),
        )
      } catch {
        // Private browsing may refuse storage; the vote still counted.
      }
      justSent.current = true
      setSentVote({ shares })
    } catch {
      setStatus('error')
    }
  }

  return (
    <RankingSection
      sectionId="vote"
      eyebrow="Have your say"
      title="Which futures get your water?"
      titleComponent="h1"
      introduction={
        sent
          ? 'Your water is in. Each tank now holds its share of everyone’s water; the dashed line marks your own pour. Pick a tank to see where that future is favored and what people said about it.'
          : 'You have one jar of fresh water. Pour it into the futures you would choose: all into one, or split across several. Once you send it, you’ll see where everyone’s water went.'
      }
      background="base.800"
    >
      <Stack spacing={jtSpacing.section.sm}>
        <Stack spacing={jtSpacing.gap.md}>
          <Typography
            variant="body1"
            sx={{ color: 'base.100', maxWidth: jtSpacing.paragraphMaxWidth.default }}
          >
            {sent ? 'See' : 'Before you vote, see'} how each future does on six criteria: {CRITERIA}
            . You can also weigh the ones that matter most to you and watch the ranking change.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} useFlexGap spacing={jtSpacing.gap.md}>
            <TextLink label="See how they rank" href="/scenarios/ranking" />
            <TextLink label="Read the scores by criterion" href="/scenarios/ranking/by-criterion" />
          </Stack>
        </Stack>

        {backend.mode === 'demo' && (
          <Typography variant="captionSmall" component="p" sx={{ color: 'warning.main' }}>
            Demo mode: no vote project is configured, so every result here is made up and your vote
            stays in this tab.
          </Typography>
        )}

        <Box
          ref={ballotRef}
          sx={{
            scrollMarginTop: (theme) =>
              `calc(${navigation.barHeight.md}px + ${theme.spacing(jtSpacing.gap.md)})`,
          }}
        >
          {sent ? (
            <VoteResults
              summary={
                <SentPanel
                  sent={sent}
                  tally={tally}
                  failed={failed}
                  demo={backend.mode === 'demo'}
                />
              }
              backend={backend}
              sent={sent}
              tally={tally}
            />
          ) : (
            // The jar panel spans the top below lg, then stands in its own column and stays in view.
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: vote.layout,
                alignItems: 'start',
                gap: jtSpacing.section.sm,
              }}
            >
              <Box
                component="aside"
                ref={panelRef}
                aria-label="Your jar"
                sx={{
                  ...borderedPanelSx,
                  minWidth: 0,
                  borderRadius: 2,
                  position: { lg: 'sticky' },
                  top: stickyTop,
                  alignSelf: 'start',
                }}
              >
                <JarPanel
                  left={left}
                  status={status}
                  details={details}
                  zipcodeError={zipcodeError}
                  onDetails={(next) => {
                    setDetails(next)
                    if (!next.zipcode || isZipcode(next.zipcode)) setZipcodeError(false)
                  }}
                  onZipcodeBlur={() => setZipcodeError(!zipcodeOk)}
                  onSend={send}
                  onReset={() => setAllocation(emptyAllocation())}
                />
                {status === 'error' && (
                  <Typography
                    variant="captionSmall"
                    component="p"
                    role="alert"
                    sx={{ mt: jtSpacing.gap.md, color: 'error.main' }}
                  >
                    Your water didn’t go through. Check your connection and try again.
                  </Typography>
                )}
              </Box>

              <Box
                component="ul"
                sx={{
                  display: 'grid',
                  gridTemplateColumns: vote.cardColumns,
                  gap: jtSpacing.gap.md,
                  m: 0,
                  p: 0,
                  listStyle: 'none',
                }}
              >
                {BALLOT.map((key) => (
                  <Box component="li" key={key} sx={{ minWidth: 0 }}>
                    <BallotCard
                      scenario={key}
                      poured={allocation[key]}
                      canPour={left > 0}
                      onStep={(delta) => setAllocation((current) => step(current, key, delta))}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </Stack>
    </RankingSection>
  )
}
