// "Conceptualizing" view, ported from JT_dashboard/src/lib/MentalModel/MentalModel.svelte.
// Fetch order matches the original: codebook first, then interview + exhibition
// mental models; the parent t-SNE loads in parallel.
import { Box, Popper, Typography } from '@mui/material'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  getCodebook,
  getCodebookParentTsne,
  getExhibitionMentalModels,
  getInterviewMentalModels,
} from '../../api'
import { readableTextOn } from '../../shared/contrast'
import AllMMs from './AllMMs'
import CodeTooltip from './CodeTooltip'
import { colorForNode, DRIVER_TYPE, IMPACT_TYPE } from './constants'
import type { CodebookEntry } from './constants'

type CodeParticipants = Record<string, string[]>

export default function MentalModel() {
  const [codebook, setCodebook] = useState<CodebookEntry[]>([])
  const [codeTsne, setCodeTsne] = useState<Record<string, number>>({})
  const [interviewServerData, setInterviewServerData] = useState<CodeParticipants>()
  const [exhibitionServerData, setExhibitionServerData] = useState<CodeParticipants>()

  useEffect(() => {
    let active = true
    const onError = (error: unknown) => console.error('Error:', error)
    getCodebook<CodebookEntry[]>()
      .then((data) => {
        if (!active) return
        setCodebook(data)
        getInterviewMentalModels<CodeParticipants>()
          .then((mms) => {
            if (active) setInterviewServerData(mms)
          })
          .catch(onError)
        getExhibitionMentalModels<CodeParticipants>()
          .then((mms) => {
            if (active) setExhibitionServerData(mms)
          })
          .catch(onError)
      })
      .catch(onError)
    getCodebookParentTsne<Record<string, number>>()
      .then((data) => {
        if (active) setCodeTsne(data)
      })
      .catch(onError)
    return () => {
      active = false
    }
  }, [])

  // Merge interview + exhibition into a single { code -> participants[] } map.
  // Participants are deduped per code via Set so overlapping IDs (if any) don't
  // double-count. Undefined until at least one source has loaded.
  const mergedServerData = useMemo(() => {
    if (!interviewServerData && !exhibitionServerData) return undefined
    const merged: CodeParticipants = {}
    const sources = [interviewServerData, exhibitionServerData].filter(
      (src): src is CodeParticipants => Boolean(src),
    )
    sources.forEach((src) => {
      Object.keys(src).forEach((code) => {
        if (!merged[code]) merged[code] = []
        merged[code] = merged[code].concat(src[code])
      })
    })
    Object.keys(merged).forEach((code) => {
      merged[code] = Array.from(new Set(merged[code]))
    })
    return merged
  }, [interviewServerData, exhibitionServerData])

  // The hovered bubble and its box on screen; its description floats beside it.
  const [hovered, setHovered] = useState<{ code: string; anchor: DOMRect }>()
  const handleHover = useCallback((code: string | undefined, anchor: DOMRect | undefined) => {
    setHovered(code && anchor ? { code, anchor } : undefined)
  }, [])
  const anchorEl = useMemo(
    () => (hovered ? { getBoundingClientRect: () => hovered.anchor } : null),
    [hovered],
  )

  return (
    // The chart fills the view; descriptions float beside the hovered bubble
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1,
        minHeight: 0,
        gap: 0.5,
        px: { xs: 2, md: 4 },
        pt: 2,
        pb: 4,
        textAlign: 'center',
      }}
    >
      <Typography variant="chartTitle" component="h2">
        Collective Mental Model
      </Typography>
      <Typography variant="meta" component="p" sx={{ color: 'base.100' }}>
        Hover over a bubble to see what it means and how many people mentioned it.
      </Typography>
      {/* Chart canvas; the legend chips pin to its top and bottom corners */}
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          mt: 1,
          // Stacked below md there is no fixed-height row to fill, so give the chart room.
          minHeight: { xs: '70vh', md: 0 },
        }}
      >
        <LegendChip type={DRIVER_TYPE} edge="top">
          Drivers
        </LegendChip>
        <LegendChip type={IMPACT_TYPE} edge="bottom">
          Impacts
        </LegendChip>
        <AllMMs
          serverData={mergedServerData}
          codeTsne={codeTsne}
          codebook={codebook}
          svgId="mm_svg"
          onHover={handleHover}
        />
      </Box>
      {/* The hovered bubble's description, beside it and kept on screen */}
      <Popper
        open={Boolean(mergedServerData && hovered)}
        anchorEl={anchorEl}
        placement="right"
        modifiers={[
          { name: 'offset', options: { offset: [0, 12] } },
          { name: 'flip', options: { fallbackPlacements: ['left', 'top', 'bottom'] } },
          { name: 'preventOverflow', options: { padding: 16 } },
        ]}
        sx={(theme) => ({
          zIndex: theme.zIndex.tooltip,
          width: theme.coDesign.mentalModel.tooltip.width,
          pointerEvents: 'none',
        })}
      >
        {mergedServerData && hovered && (
          <CodeTooltip
            codebook={codebook}
            all_code_participants={mergedServerData}
            selected_code={hovered.code}
          />
        )}
      </Popper>
    </Box>
  )
}

// Drivers / Impacts key, filled with the same colour as that half's bubbles.
function LegendChip({
  type,
  edge,
  children,
}: {
  type: string
  edge: 'top' | 'bottom'
  children: ReactNode
}) {
  return (
    <Typography
      variant="columnHead"
      sx={(theme) => {
        const mm = theme.coDesign.mentalModel
        const fill = colorForNode(type, mm.node)
        return {
          position: 'absolute',
          left: theme.spacing(1),
          [edge]: theme.spacing(1),
          zIndex: 1,
          px: 1.5,
          py: 0.75,
          borderRadius: mm.legendRadius,
          pointerEvents: 'none',
          bgcolor: fill,
          color: readableTextOn(fill, mm.text.light, mm.text.dark),
        }
      }}
    >
      {children}
    </Typography>
  )
}
