import { Box, Container, useMediaQuery, useTheme } from '@mui/material'
import { useState } from 'react'
import {
  methodNavigation,
  type Future,
  type FutureId,
  type MethodSectionId,
} from '@/content/modeling'
import { jtSpacing, navigation } from '@/theme'
import { Footer, Navbar, PageHero, NavRail, SectionBar } from '@/ui'
import ApproachesSection from './components/method/ApproachesSection'
import BaselinesSection from './components/method/BaselinesSection'
import ModelsSection from './components/method/ModelsSection'
import ScenariosSection from './components/method/ScenariosSection'
import SeeResultsSection from './components/method/SeeResultsSection'
import useActiveSection from './components/method/useActiveSection'

/** /scenarios/modeling/method: how each future is modeled, the supporting page to the results. */
export default function MethodPage() {
  const theme = useTheme()
  const isLgUp = useMediaQuery(theme.breakpoints.up('lg'), { noSsr: true })
  const isXlUp = useMediaQuery(theme.breakpoints.up('xl'), { noSsr: true })
  const [selectedFutureId, setSelectedFutureId] = useState<FutureId>('eco')
  const [activeSection, setActiveSection] = useActiveSection(methodNavigation)

  const showFuture = (future: Future) => {
    setSelectedFutureId(future.id)
    document.getElementById('scenarios')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <Navbar />
      <Box component="main" sx={{ bgcolor: 'base.800', color: 'common.white' }}>
        <PageHero
          title="How Scenarios Are Modeled"
          summary="Every future is modeled one of two ways: by changing the Delta’s geometry or by changing the water that flows through it. See how each scenario is built and which baseline it is compared with."
          summaryVariant="body1"
          image="/images/scenarios/web/cover.webp"
        />
        {/* As on the story pages: from lg to xl the sections ride in a bar; from xl up they're a rail. */}
        {isLgUp && !isXlUp && <SectionBar sections={[...methodNavigation]} sticky />}

        <Container maxWidth={false} sx={{ width: '90dvw', px: 0, py: 0 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                xl: `${navigation.railColumn} minmax(0, 1fr)`,
              },
              columnGap: { xl: jtSpacing.section.md },
              alignItems: 'start',
            }}
          >
            {/* The rail's cell spans the rows beside it, so the rail stays pinned through all of them. */}
            {(isXlUp || !isLgUp) && (
              <Box
                sx={{ gridColumn: { xl: 1 }, gridRow: { xl: '1 / span 2' }, alignSelf: 'stretch' }}
              >
                <NavRail
                  variant="page"
                  items={[...methodNavigation]}
                  ariaLabel="Method page sections"
                  activeItemId={activeSection}
                  onNavigate={(id) => setActiveSection(id as MethodSectionId)}
                />
              </Box>
            )}

            {/* The two approaches, each future in turn, then what they are read against and run in. */}
            <Box component="div" sx={{ gridColumn: { xl: 2 }, gridRow: { xl: 1 }, minWidth: 0 }}>
              <ApproachesSection />
              <ScenariosSection selectedId={selectedFutureId} onSelect={setSelectedFutureId} />
              <BaselinesSection onSelectFuture={showFuture} />
              <ModelsSection />
            </Box>
            <SeeResultsSection />
          </Box>
        </Container>
      </Box>
      <Footer />
    </>
  )
}
