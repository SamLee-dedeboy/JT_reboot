import { Box, Button, ButtonBase, Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import { jtSpacing, ranking } from '@/theme'
import { focusRing } from '@/ui/focusRing'
import type { MapBounds } from '@/map/cameras'
import { MIN_PLACE_VOTES } from '../../model/votes'
import type { VoteKey } from '../../model/votes'
import PartsRow from './PartsRow'
import { BALLOT, SCENARIO_NAME, everyonesParts, favoritesOf } from './voteDisplay'
import type { VotePlace } from './voteDisplay'
import type { PlaceUnit } from './votePlaces'

interface Row {
  key: string
  name: string
  parts: number
  fill: number
  leads: boolean
  onPick: () => void
}

function Rows({ heading, rows }: { heading: string; rows: Row[] }) {
  return (
    <>
      <Typography
        variant="captionSmall"
        component="p"
        sx={{ pt: jtSpacing.gap.sm, borderTop: 1, borderColor: 'border.default' }}
      >
        {heading}
      </Typography>
      {/* The rows reach past the panel's text so their hover has room around it. */}
      <Box
        component="ul"
        sx={{
          mx: -1,
          my: 0,
          p: 0,
          listStyle: 'none',
          [`@container (min-width: ${ranking.vote.places.list.twoColumnsFrom}px)`]: {
            columnCount: 2,
            columnGap: jtSpacing.gap.md,
          },
          '& > li': { breakInside: 'avoid' },
        }}
      >
        {rows.map(({ key, onPick, ...row }) => (
          <li key={key}>
            <ButtonBase
              onClick={onPick}
              sx={{
                width: '100%',
                px: 1,
                py: 0.5,
                borderRadius: 1,
                textAlign: 'left',
                '&:hover': { bgcolor: 'translucent.100' },
                '&.Mui-focusVisible': focusRing,
              }}
            >
              <PartsRow {...row} quiet />
            </ButtonBase>
          </li>
        ))}
      </Box>
    </>
  )
}

const Title = ({ children }: { children: ReactNode }) => (
  <Typography variant="body1Strong" component="p" sx={{ color: 'common.white' }}>
    {children}
  </Typography>
)

/**
 * The map in words. With a future picked, every place by how many of its parts went to that
 * future; with a place picked, every future by how many of that place's parts it got. Each
 * row leads to the other list.
 */
export default function VotePlacesList({
  places,
  scenario,
  leader,
  picked,
  unit,
  onPlace,
  onScenario,
  onZoom,
}: {
  /** The places in view. */
  places: VotePlace[]
  scenario: VoteKey
  /** The future with the most water overall: green here as it is in the tanks. */
  leader: VoteKey | null
  picked?: VotePlace
  unit: PlaceUnit
  onPlace: (id: string | null) => void
  onScenario: (scenario: VoteKey) => void
  /** Zooms the map in to the places a region or an area is made of. */
  onZoom: (bounds: MapBounds) => void
}) {
  if (picked) {
    const { breakdown } = picked
    const all = picked.tally.count
    const total = BALLOT.reduce((sum, key) => sum + everyonesParts(picked.tally, key), 0)
    const rows = BALLOT.map((key) => ({
      key,
      name: SCENARIO_NAME[key],
      parts: everyonesParts(picked.tally, key),
      fill: picked.tally.totals[key] / all,
      leads: key === leader,
      onPick: () => onScenario(key),
    })).sort((a, b) => b.parts - a.parts)
    return (
      <Stack useFlexGap spacing={jtSpacing.gap.sm}>
        <Box>
          <Stack
            direction="row"
            spacing={jtSpacing.gap.xs}
            sx={{ justifyContent: 'space-between', alignItems: 'center' }}
          >
            <Title>{picked.name}</Title>
            <Button
              variant="text"
              onClick={() => onPlace(null)}
              sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
            >
              All {unit}s
            </Button>
          </Stack>
          <Typography variant="captionSmall" component="p" sx={{ mt: 0.5 }}>
            {picked.detail}
          </Typography>
        </Box>
        <Rows heading={`Where its ${total.toLocaleString()} parts went`} rows={rows} />
        {breakdown && (
          <Button
            variant="outlined"
            color="inherit"
            onClick={() => onZoom(breakdown)}
            sx={{ alignSelf: 'flex-start', borderColor: 'border.strong' }}
          >
            Zoom in to its places
          </Button>
        )}
      </Stack>
    )
  }

  const given = places
    .map((place) => ({ place, parts: everyonesParts(place.tally, scenario) }))
    .filter(({ parts }) => parts > 0)
    .sort((a, b) => b.parts - a.parts)
  const most = given[0]?.parts ?? 1
  const won = places.filter(({ tally }) => favoritesOf(tally).includes(scenario)).length
  return (
    <Stack useFlexGap spacing={jtSpacing.gap.sm}>
      <Box>
        <Title>{SCENARIO_NAME[scenario]}</Title>
        <Typography variant="captionSmall" component="p" sx={{ mt: 0.5 }}>
          {places.length === 0
            ? `No place in view has ${MIN_PLACE_VOTES} or more votes yet. Move the map or zoom out.`
            : `It got the most water in ${won || 'none'} of ${
                places.length === 1 ? `this 1 ${unit}` : `these ${places.length} ${unit}s`
              }.`}
        </Typography>
      </Box>
      {given.length > 0 && (
        <Rows
          heading={`Parts it got from each ${unit}`}
          rows={given.map(({ place, parts }) => ({
            key: place.id,
            name: place.name,
            parts,
            fill: parts / most,
            leads: favoritesOf(place.tally).includes(scenario),
            onPick: () => onPlace(place.id),
          }))}
        />
      )}
    </Stack>
  )
}
