// Scenario picker, ported from JT_dashboard/src/lib/Linking/ScenarioOverview.svelte.
// The scenario description panel was dropped; a hovered bubble's details float
// beside it in the graph instead (Linking.tsx).
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import { Box, ButtonBase, Typography } from '@mui/material'
import { keyframes } from '@mui/material/styles'
import { useEffect, useState } from 'react'
import { getScenarios } from '../../api'
import ColumnHeading from './ColumnHeading'
import type { tScenarioData } from './types'
import { scenarioName } from '@/content/names'
import { focusRing } from '@/ui/focusRing'
import { choiceCardSx } from '@/ui/surfaceStyles'

const loadingPulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.3; }
  50% { transform: scale(1.2); opacity: 1; }
`

interface ScenarioOverviewProps {
  selectedScenario: tScenarioData | undefined
  onSelectScenario: (scenario: tScenarioData | undefined) => void
}

export default function ScenarioOverview({
  selectedScenario,
  onSelectScenario,
}: ScenarioOverviewProps) {
  const [scenarioOverview, setScenarioOverview] = useState<tScenarioData[] | undefined>(undefined)

  useEffect(() => {
    let cancelled = false
    getScenarios<tScenarioData[]>()
      .then((data) => {
        if (cancelled) return
        setScenarioOverview(data)
        onSelectScenario(data[0])
      })
      .catch((error) => {
        console.error('Error:', error)
      })
    return () => {
      cancelled = true
    }
    // Fetch once on mount, like Svelte's onMount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!scenarioOverview) {
    return (
      <Typography
        variant="body1"
        sx={{
          color: 'base.50',
          transformOrigin: 'center',
          animation: `${loadingPulse} 2s infinite ease-in-out`,
        }}
      >
        Loading...
      </Typography>
    )
  }

  return (
    // Scenario picker column
    <Box sx={{ zIndex: 10, display: 'flex', flexShrink: 0, flexDirection: 'column', gap: 2 }}>
      <ColumnHeading sx={{ pl: 0.5, color: 'base.50' }}>Scenario</ColumnHeading>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexWrap: 'wrap',
          flexGrow: 1,
          justifyContent: 'space-between',
          gap: 2,
          mx: 0.5,
        }}
      >
        {scenarioOverview.map((scenario) => (
          <ScenarioButton
            key={scenario.name}
            active={selectedScenario?.name === scenario.name}
            onClick={() => onSelectScenario(scenario)}
          >
            {scenario.name === 'Tunnel Vision' ? scenarioName('tunnel') : scenario.name}
          </ScenarioButton>
        ))}
      </Box>
    </Box>
  )
}

// One scenario in the picker: the site's choice card, filled green once chosen.
function ScenarioButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: string
}) {
  return (
    <ButtonBase
      onClick={onClick}
      aria-pressed={active}
      sx={(theme) => ({
        ...choiceCardSx(active),
        justifyContent: 'space-between',
        gap: theme.jtSpacing.gap.xs,
        width: theme.coDesign.linking.scenarioButton.width,
        minHeight: theme.coDesign.linking.scenarioButton.minHeight,
        px: theme.jtSpacing.component.sm,
        py: theme.jtSpacing.component.xs,
        borderRadius: 1,
        textAlign: 'left',
        transition: 'background-color 180ms ease, border-color 180ms ease, color 180ms ease',
        '&.Mui-focusVisible': focusRing,
      })}
    >
      <Typography
        component="span"
        variant={active ? 'controlValueSelected' : 'controlValue'}
        sx={{ minWidth: 0 }}
      >
        {children}
      </Typography>
      {active && <CheckRoundedIcon aria-hidden sx={{ flexShrink: 0, width: 18, height: 18 }} />}
    </ButtonBase>
  )
}
