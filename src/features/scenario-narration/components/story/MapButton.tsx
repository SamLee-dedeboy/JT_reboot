import MapOutlinedIcon from '@mui/icons-material/MapOutlined'
import { ButtonBase } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { jtSpacing } from '@/theme'

/**
 * Switches something on the story map, in that thing's own color: an outlined pill with a map
 * icon while it is off, filled while it is on. The Tribal territories and the upstream
 * landscapes share it.
 */
export default function MapButton({
  on,
  onToggle,
  color,
  label,
  ariaLabel,
}: {
  on: boolean
  onToggle: () => void
  color: string
  label: string
  /** A fuller name for assistive technology, when the visible label is short. */
  ariaLabel?: string
}) {
  return (
    <ButtonBase
      onClick={onToggle}
      aria-pressed={on}
      aria-label={ariaLabel}
      sx={(theme) => ({
        alignSelf: 'flex-start',
        gap: jtSpacing.gap.sm,
        minHeight: 44,
        px: jtSpacing.component.md,
        borderRadius: 999,
        border: 1.5,
        borderColor: color,
        bgcolor: on ? color : 'translucent.900',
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
      <MapOutlinedIcon aria-hidden="true" sx={{ width: 20, height: 20 }} />
      {label}
    </ButtonBase>
  )
}
