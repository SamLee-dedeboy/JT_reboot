// The row of chips above the acreage chart: all three landscapes, or one picked out. The
// picked landscape is highlighted on the habitat map and becomes the chart's only measure.
import MapOutlinedIcon from '@mui/icons-material/MapOutlined'
import { ButtonBase, Stack } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { jtSpacing, palette } from '@/theme'
import { HABITAT_META, LANDSCAPES } from './habitats'
import type { Landscape } from './types'

export default function LandscapeChips({
  value,
  onChange,
}: {
  value: Landscape | null
  onChange: (landscape: Landscape | null) => void
}) {
  return (
    <Stack
      direction="row"
      useFlexGap
      role="group"
      aria-label="Show one landscape on the chart and the map"
      sx={{ flexWrap: 'wrap', gap: jtSpacing.gap.xs }}
    >
      <Chip
        label="Show all"
        color={palette.common.white}
        on={value === null}
        onClick={() => onChange(null)}
      />
      {LANDSCAPES.map((landscape) => (
        <Chip
          key={landscape}
          label={HABITAT_META[landscape].label}
          color={HABITAT_META[landscape].baseColor}
          icon
          on={value === landscape}
          onClick={() => onChange(value === landscape ? null : landscape)}
        />
      ))}
    </Stack>
  )
}

/** An outlined pill in its color, filled while it is on. */
function Chip({
  label,
  color,
  icon = false,
  on,
  onClick,
}: {
  label: string
  color: string
  icon?: boolean
  on: boolean
  onClick: () => void
}) {
  return (
    <ButtonBase
      onClick={onClick}
      aria-pressed={on}
      sx={(theme) => ({
        gap: jtSpacing.gap.xs,
        minHeight: 40,
        px: jtSpacing.component.sm,
        borderRadius: 999,
        border: 1.5,
        borderColor: color,
        bgcolor: on ? color : 'transparent',
        color: on ? 'common.black' : color,
        whiteSpace: 'nowrap',
        typography: 'button',
        transition: theme.transitions.create(['background-color', 'color']),
        '&:hover': { bgcolor: on ? color : alpha(color, 0.12) },
        '&.Mui-focusVisible': {
          outline: `2px solid ${theme.palette.common.white}`,
          outlineOffset: theme.spacing(0.5),
        },
      })}
    >
      {icon && <MapOutlinedIcon aria-hidden="true" sx={{ width: 18, height: 18 }} />}
      {label}
    </ButtonBase>
  )
}
