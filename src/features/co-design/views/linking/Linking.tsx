// "Designing" view, ported from JT_dashboard/src/lib/Linking/Linking.svelte.
// The scenario picker sits at left and the code graph fills the rest; a hovered
// bubble's details float beside it instead of in a description column.
import { Box, Popper } from '@mui/material'
import type { PopperProps } from '@mui/material'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Ref } from 'react'
import ColumnHeading from './ColumnHeading'
import GraphNodeTooltip from './GraphNodeTooltip'
import type { GraphNode } from './renderers/CodeGraphRenderer'
import ScenarioCodes from './ScenarioCodes'
import ScenarioOverview from './ScenarioOverview'
import type { tScenarioData } from './types'

// Popper.js's instance, as MUI's Popper hands it to `popperRef`.
type PopperInstance = PopperProps['popperRef'] extends Ref<infer T> | undefined ? T : never

// Time (ms) to move the pointer from a bubble into its tooltip before it closes.
const CLOSE_DELAY = 200

export default function Linking() {
  const [selectedScenario, setSelectedScenario] = useState<tScenarioData | undefined>(undefined)
  // The hovered bubble and its box on screen.
  const [hovered, setHovered] = useState<{ code: GraphNode; anchor: DOMRect }>()
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const cancelClose = () => clearTimeout(closeTimer.current)
  const closeSoon = useCallback(() => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setHovered(undefined), CLOSE_DELAY)
  }, [])
  useEffect(() => () => clearTimeout(closeTimer.current), [])

  // A new bubble opens at once; leaving one closes after CLOSE_DELAY, unless the
  // pointer reaches the tooltip, so its summary can be scrolled.
  const handleHover = useCallback(
    (code: GraphNode | undefined, anchor?: DOMRect) => {
      if (code && anchor) {
        clearTimeout(closeTimer.current)
        setHovered({ code, anchor })
      } else {
        closeSoon()
      }
    },
    [closeSoon],
  )

  // The Svelte $effect cleared the selected code whenever the scenario changed.
  const changeScenario = (scenario: tScenarioData | undefined) => {
    if (scenario === selectedScenario) return
    setSelectedScenario(scenario)
    setHovered(undefined)
  }

  // Re-place the tooltip as its summary loads and it grows.
  const popperRef = useRef<PopperInstance>(null)
  const [tooltipEl, setTooltipEl] = useState<HTMLDivElement | null>(null)
  useEffect(() => {
    if (!tooltipEl) return
    const observer = new ResizeObserver(() => popperRef.current?.update())
    observer.observe(tooltipEl)
    return () => observer.disconnect()
  }, [tooltipEl])

  const anchorEl = useMemo(
    () => (hovered ? { getBoundingClientRect: () => hovered.anchor } : null),
    [hovered],
  )

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        flexGrow: 1,
        gap: 3,
        pt: 3,
        px: 4,
        pb: 4,
        textAlign: 'center',
      }}
    >
      {/* Scenario picker */}
      <ScenarioOverview selectedScenario={selectedScenario} onSelectScenario={changeScenario} />
      {/* The scenario's code graph, across the rest of the view */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <ColumnHeading>Public ideas &amp; values</ColumnHeading>
        <Box
          sx={(theme) => ({
            position: 'relative',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            overflow: 'hidden',
            bgcolor: theme.coDesign.linking.graph.background,
            border: theme.coDesign.linking.graph.border,
            borderRadius: theme.coDesign.linking.graph.radius,
          })}
        >
          <ScenarioCodes selectedScenario={selectedScenario} onSelectCode={handleHover} />
        </Box>
      </Box>
      {/* The hovered bubble's details, beside it and kept on screen */}
      <Popper
        open={Boolean(hovered)}
        anchorEl={anchorEl}
        popperRef={popperRef}
        ref={setTooltipEl}
        placement="right"
        modifiers={[
          { name: 'offset', options: { offset: [0, 12] } },
          { name: 'flip', options: { fallbackPlacements: ['left', 'top', 'bottom'] } },
          { name: 'preventOverflow', options: { padding: 16 } },
        ]}
        onMouseEnter={cancelClose}
        onMouseLeave={closeSoon}
        sx={(theme) => {
          const tooltip = theme.coDesign.linking.tooltip
          return {
            zIndex: theme.zIndex.tooltip,
            display: 'flex',
            flexDirection: 'column',
            width: tooltip.width,
            maxHeight: tooltip.maxHeight,
            overflow: 'hidden',
            bgcolor: theme.chart.tooltip.background,
            border: `1px solid ${theme.chart.tooltip.border}`,
            borderRadius: tooltip.radius,
            boxShadow: tooltip.shadow,
          }
        }}
      >
        {hovered && (
          <GraphNodeTooltip code={hovered.code} handleClose={() => setHovered(undefined)} />
        )}
      </Popper>
    </Box>
  )
}
