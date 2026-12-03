import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import { Box, ButtonBase, Typography } from '@mui/material'
import { jtSpacing } from '@/theme'
import { focusRing } from '@/ui/focusRing'
import { choiceCardSx } from '@/ui/surfaceStyles'
import GroupHeading from './GroupHeading'

type ChoiceOption = { id: string; label: string }

/** A set of cards under a heading: "Changes to landscape" sits in the ranking table's green. */
export interface ChoiceSubgroup {
  id: string
  title: string
  options: readonly ChoiceOption[]
}

/**
 * A labeled group of cards. `subgroups` split it under green headings, as "Adaptation scenarios"
 * splits into changes to landscape and changes to water flow; `heading: 'group'` gives a group
 * without subgroups that same green heading.
 */
export interface ChoiceGroup {
  id: string
  title: string
  heading?: 'label' | 'group'
  options?: readonly ChoiceOption[]
  subgroups?: readonly ChoiceSubgroup[]
}

const columns = (count: number) => `repeat(${count}, minmax(0, 1fr))`

const optionCount = (group: ChoiceGroup) =>
  group.subgroups
    ? group.subgroups.reduce((sum, { options }) => sum + options.length, 0)
    : (group.options?.length ?? 0)

function Cards({
  options,
  widest,
  value,
  onChange,
}: {
  options: readonly ChoiceOption[]
  widest: number
  value: string
  onChange: (id: string) => void
}) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: columns(2),
          sm: columns(3),
          md: columns(widest),
          xl: columns(options.length),
        },
        gap: jtSpacing.gap.xs,
      }}
    >
      {options.map((option) => {
        const active = option.id === value
        return (
          <ButtonBase
            key={option.id}
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            sx={{
              ...choiceCardSx(active),
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: jtSpacing.gap.xs,
              p: jtSpacing.component.sm,
              textAlign: 'left',
              '&.Mui-focusVisible': focusRing,
            }}
          >
            <Typography component="span" variant="chartTitle" sx={{ minWidth: 0 }}>
              {option.label}
            </Typography>
            {/* Always laid out, so a label does not rewrap when its card is chosen. */}
            <CheckRoundedIcon fontSize="small" sx={{ visibility: active ? 'visible' : 'hidden' }} />
          </ButtonBase>
        )
      })}
    </Box>
  )
}

/**
 * One choice among labeled groups, on the same cards as the ranking page's "Choose how to
 * compare". The groups stack with their cards on one grid, then share a row where all fit.
 */
export default function ChoiceCards({
  groups,
  value,
  onChange,
}: {
  groups: readonly ChoiceGroup[]
  value: string
  onChange: (id: string) => void
}) {
  const widest = Math.max(
    ...groups.flatMap((group) =>
      group.subgroups
        ? group.subgroups.map(({ options }) => options.length)
        : [group.options?.length ?? 0],
    ),
  )

  // Where the groups share a row, a group without subgroups leaves the green heading's row
  // empty, so its cards line up with the subgroups' cards (rows: title, heading, cards).
  const nested = groups.some((group) => group.subgroups)
  const rowsOnXl = (span: number) =>
    nested
      ? {
          display: { xl: 'grid' },
          gridRow: { xl: `span ${span}` },
          gridTemplateRows: { xl: 'subgrid' },
        }
      : {}

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          xl: groups.map((group) => `${optionCount(group)}fr`).join(' '),
        },
        gridTemplateRows: nested ? { xl: 'auto auto auto' } : undefined,
        gap: jtSpacing.gap.md,
        rowGap: nested ? { xl: 0 } : undefined,
      }}
    >
      {groups.map((group) => {
        const titleId = `choice-group-${group.id}`
        return (
          <Box
            key={group.id}
            role="group"
            aria-labelledby={titleId}
            sx={{ minWidth: 0, ...rowsOnXl(3) }}
          >
            {group.heading === 'group' ? (
              <GroupHeading id={titleId}>{group.title}</GroupHeading>
            ) : (
              <Typography
                id={titleId}
                variant="columnHead"
                component="p"
                sx={{ mb: jtSpacing.gap.xs }}
              >
                {group.title}
              </Typography>
            )}
            {group.subgroups ? (
              <Box
                sx={{
                  ...rowsOnXl(2),
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'minmax(0, 1fr)',
                    md: group.subgroups.map(({ options }) => `${options.length}fr`).join(' '),
                  },
                  gap: jtSpacing.gap.md,
                  rowGap: { xl: 0 },
                }}
              >
                {group.subgroups.map((subgroup) => (
                  <Box
                    key={subgroup.id}
                    role="group"
                    aria-labelledby={`choice-group-${subgroup.id}`}
                    sx={{ minWidth: 0, ...rowsOnXl(2) }}
                  >
                    <GroupHeading id={`choice-group-${subgroup.id}`}>{subgroup.title}</GroupHeading>
                    <Cards
                      options={subgroup.options}
                      widest={subgroup.options.length}
                      value={value}
                      onChange={onChange}
                    />
                  </Box>
                ))}
              </Box>
            ) : (
              <Box sx={nested ? { gridRow: { xl: 3 } } : undefined}>
                <Cards
                  options={group.options ?? []}
                  widest={widest}
                  value={value}
                  onChange={onChange}
                />
              </Box>
            )}
          </Box>
        )
      })}
    </Box>
  )
}
