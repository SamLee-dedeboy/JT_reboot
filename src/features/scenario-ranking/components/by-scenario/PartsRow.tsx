import { Box, Typography } from '@mui/material'
import { jtSpacing, ranking } from '@/theme'
import { partsLabel } from './voteDisplay'

const { splitBar } = ranking.vote

/** A name and its parts over a bar: a row of a jar's split, or of the vote map's list. */
export default function PartsRow({
  name,
  parts,
  fill,
  leads,
  quiet,
}: {
  name: string
  parts: number
  /** The bar's length, 0–1. */
  fill: number
  /** Nothing else has more: the row is bold and its bar green. */
  leads?: boolean
  /** A row in a list, where only the leading ones stand out. */
  quiet?: boolean
}) {
  const type = leads ? 'tableValueStrong' : 'body2'
  const ink = quiet && !leads ? 'base.100' : 'common.white'
  return (
    <Box
      component="span"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) auto',
        columnGap: jtSpacing.gap.xs,
        rowGap: 0.5,
        alignItems: 'baseline',
        width: '100%',
      }}
    >
      <Typography variant={type} component="span" sx={{ color: ink }}>
        {name}
      </Typography>
      <Typography
        variant={quiet ? type : 'chipLabel'}
        component="span"
        sx={{ color: quiet ? ink : 'salinity.teal' }}
      >
        {partsLabel(parts)}
      </Typography>
      <Box
        component="span"
        aria-hidden
        sx={{
          gridColumn: '1 / -1',
          height: splitBar.height,
          borderRadius: splitBar.radius,
          bgcolor: 'border.subtle',
          overflow: 'hidden',
        }}
      >
        <Box
          component="span"
          sx={{
            display: 'block',
            width: `${fill * 100}%`,
            height: '100%',
            borderRadius: splitBar.radius,
            bgcolor: leads ? 'primary.main' : 'salinity.teal',
          }}
        />
      </Box>
    </Box>
  )
}
