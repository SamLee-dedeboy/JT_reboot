import { Box, Container, Stack, useMediaQuery, useTheme } from '@mui/material'
import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { scenarioBySlug, storyInReadingOrder, storyScenarios } from '@/content/scenarios'
import { getConfig } from '@/map/scenarios/config'
import { jtSpacing, navigation } from '@/theme'
import { Footer, Navbar, NavRail } from '@/ui'
import MobileStoryNav from './components/story/MobileStoryNav'
import NextScenarioCard from './components/story/NextScenarioCard'
import StoryChapter from './components/story/StoryChapter'
import StoryClosing from './components/story/StoryClosing'
import StoryHero from './components/story/StoryHero'
import { storyGridColumns } from './components/story/storyLayout'
import StoryMap from './components/story/StoryMap'
import StoryTabs from './components/story/StoryTabs'
import useMapState from './components/story/useMapState'

/**
 * /scenarios/:scenarioSlug: the scenario's story beside its map. From lg up the scenario
 * tabs and a sticky map column frame the text, with the sections in a bar under the tabs
 * (a rail beside the text from xl up); below lg the text runs alone and a bottom dock
 * (MobileStoryNav) carries the sections, the map and the way between scenarios.
 */
export default function StoryPage() {
  const theme = useTheme()
  const isLgUp = useMediaQuery(theme.breakpoints.up('lg'), { noSsr: true })
  const isXlUp = useMediaQuery(theme.breakpoints.up('xl'), { noSsr: true })
  const { scenarioSlug = '' } = useParams()
  const scenario = scenarioBySlug[scenarioSlug]
  const isTieredOutflows = scenarioSlug === 'tiered-outflows'
  const boldPrimaryBlue = scenarioSlug === 'new-green-watershed'
  const [selectedHabitatType, setSelectedHabitatType] = useState<string | null>(null)
  const [showTerritories, setShowTerritories] = useState(false)
  // Below lg the map is a full-screen sheet: switching a site on from the text opens it.
  const [mapOpen, setMapOpen] = useState(false)
  // Scrolling into another map view (the Delta, the watershed) cancels any highlight
  const { scope: scrolledScope } = useMapState(getConfig(scenarioSlug))
  const [highlightScope, setHighlightScope] = useState(scrolledScope)
  if (scrolledScope !== highlightScope) {
    setHighlightScope(scrolledScope)
    setSelectedHabitatType(null)
    setShowTerritories(false)
  }
  // Picking a Delta habitat brings the map back to the Delta; the territories take it statewide.
  const selectHabitat = (update: (current: string | null) => string | null) => {
    const next = update(selectedHabitatType)
    setShowTerritories(false)
    setSelectedHabitatType(next)
    if (next && !isLgUp) setMapOpen(true)
  }
  const toggleTerritories = () => {
    setSelectedHabitatType(null)
    setShowTerritories(!showTerritories)
    if (!showTerritories && !isLgUp) setMapOpen(true)
  }

  if (!scenario) return <Navigate to="/scenarios" replace />
  const chapters = storyInReadingOrder(scenario)
  const sections = chapters.map(({ anchor, label }) => ({ id: anchor, label }))
  const storyIndex = storyScenarios.findIndex((story) => story.slug === scenario.slug)
  const scenarioSteps =
    storyIndex === -1
      ? undefined
      : {
          previous: storyScenarios[storyIndex - 1],
          next: storyScenarios[storyIndex + 1],
          total: storyScenarios.length,
        }

  return (
    <>
      <Navbar />
      <Box component="main" sx={{ bgcolor: 'base.800', color: 'common.white' }}>
        <StoryHero
          scenario={scenario}
          isTieredOutflows={isTieredOutflows}
          scenarioSteps={isLgUp ? undefined : scenarioSteps}
        />
        {/* From lg to xl the sections ride under the scenario tabs; from xl up they're a rail. */}
        {isLgUp && (!isTieredOutflows || !isXlUp) && (
          <StoryTabs
            currentSlug={scenario.slug}
            showScenarios={!isTieredOutflows}
            sections={isXlUp ? undefined : sections}
          />
        )}

        <Container
          maxWidth={false}
          sx={{
            // A phone gives the text the screen, less a narrow gutter
            width: { xs: 1, sm: '90dvw' },
            px: { xs: jtSpacing.component.md, sm: 0 },
            py: { xs: jtSpacing.section.lg, md: jtSpacing.section.xl },
          }}
        >
          <Box
            sx={{
              display: { xs: 'block', lg: 'grid' },
              gridTemplateColumns: storyGridColumns,
              gap: jtSpacing.section.md,
              alignItems: 'start',
            }}
          >
            {isXlUp && (
              <NavRail variant="page" ariaLabel={`${scenario.title} sections`} items={sections} />
            )}
            <Stack spacing={jtSpacing.section.lg}>
              {chapters.map(({ chapter, anchor }) => (
                <StoryChapter
                  key={chapter.title}
                  chapter={chapter}
                  anchor={anchor}
                  scenarioSlug={scenario.slug}
                  isTieredOutflows={isTieredOutflows}
                  boldPrimaryBlue={boldPrimaryBlue}
                  selectedHabitatType={selectedHabitatType}
                  onSelectHabitat={selectHabitat}
                  showTerritories={showTerritories}
                  onToggleTerritories={toggleTerritories}
                />
              ))}
            </Stack>
            {isLgUp && (
              <StoryMap
                scenario={scenario}
                selectedHabitatType={selectedHabitatType}
                showTerritories={showTerritories}
              />
            )}
          </Box>

          <StoryClosing scenario={scenario} boldPrimaryBlue={boldPrimaryBlue} />
          {!isLgUp && scenarioSteps && <NextScenarioCard next={scenarioSteps.next} />}
        </Container>
      </Box>
      <Footer />

      {/* Below lg: the bottom dock, and room under the footer so it never covers it. */}
      {!isLgUp && (
        <>
          <MobileStoryNav
            scenario={scenario}
            chapters={chapters}
            selectedHabitatType={selectedHabitatType}
            onSelectHabitat={selectHabitat}
            isTieredOutflows={isTieredOutflows}
            showTerritories={showTerritories}
            onToggleTerritories={toggleTerritories}
            mapOpen={mapOpen}
            onMapOpenChange={setMapOpen}
          />
          <Box
            aria-hidden="true"
            sx={{ height: navigation.bottomDock.clearance, bgcolor: 'base.900' }}
          />
        </>
      )}
    </>
  )
}
