// "Shared Values and Concerns" as a card floating over the interview flow, so the
// five question columns can span the whole view. Drag it by its title bar
// (kept inside the view) and fold it down to that bar.
import DragIndicatorIcon from '@mui/icons-material/DragIndicator'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { Box, IconButton, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import { motion, useDragControls } from 'framer-motion'
import { useId, useState } from 'react'
import type { RefObject } from 'react'
import Combinations from './Combinations'

const PanelCard = styled(motion.div)(({ theme }) => {
  const tokens = theme.coDesign.flow.controlPanel
  return {
    position: 'absolute',
    // Anchored by its top so folding keeps the title bar where it is.
    top: theme.spacing(tokens.inset),
    right: theme.spacing(tokens.inset),
    zIndex: theme.zIndex.appBar,
    display: 'flex',
    flexDirection: 'column',
    color: theme.coDesign.flow.text,
    background: tokens.background,
    outline: tokens.outline,
    borderRadius: tokens.radius,
    boxShadow: tokens.shadow,
    [theme.breakpoints.up('lg')]: { width: tokens.width.lg },
    [theme.breakpoints.up('xl')]: { width: tokens.width.xl },
  }
})

export default function SharedValuesPanel({
  boundsRef,
}: {
  /** The view the panel floats over; dragging keeps it inside. */
  boundsRef: RefObject<HTMLElement | null>
}) {
  const dragControls = useDragControls()
  const [open, setOpen] = useState(true)
  const bodyId = useId()

  return (
    <PanelCard
      drag
      dragControls={dragControls}
      dragListener={false}
      dragConstraints={boundsRef}
      dragMomentum={false}
      dragElastic={0}
    >
      {/* Title bar: the drag handle, and the fold toggle */}
      <Box
        onPointerDown={(e) => dragControls.start(e)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
          pl: 1,
          pr: 0.5,
          py: 0.5,
          cursor: 'grab',
          touchAction: 'none',
          userSelect: 'none',
          '&:active': { cursor: 'grabbing' },
        }}
      >
        <DragIndicatorIcon
          aria-hidden
          sx={(theme) => ({
            width: 18,
            height: 18,
            color: theme.coDesign.flow.controlPanel.handle,
          })}
        />
        <Typography variant="chartTitle" component="h2" sx={{ flexGrow: 1 }}>
          Shared Values and Concerns
        </Typography>
        <IconButton
          size="small"
          aria-expanded={open}
          aria-controls={bodyId}
          aria-label={open ? 'Fold panel' : 'Unfold panel'}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setOpen((v) => !v)}
          sx={{ color: 'inherit' }}
        >
          {open ? <ExpandMoreIcon /> : <ExpandLessIcon />}
        </IconButton>
      </Box>
      <Box id={bodyId} hidden={!open} sx={{ display: open ? 'flex' : 'none', pb: 2, pr: 1 }}>
        <Combinations />
      </Box>
    </PanelCard>
  )
}
