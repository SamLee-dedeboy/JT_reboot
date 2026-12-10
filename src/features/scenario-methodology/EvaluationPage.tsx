import { Box, Container } from '@mui/material'
import { jtSpacing, navigation } from '@/theme'
import { Footer, Navbar, PageHero, NavRail, SectionBar, TeamIcon } from '@/ui'
import { criteria } from '@/content/criteria'
import { teamStyle } from '@/ui/teamStyle'
import HowComparedSection from './components/evaluation/HowComparedSection'
import HowEvaluatedSection from './components/evaluation/HowEvaluatedSection'
import useActiveSection from './components/evaluation/useActiveSection'

const sectionNavigation = [
  { id: 'how-evaluated', label: 'Comparative Scenario Evaluation' },
  ...criteria.map((team) => ({
    id: team.id,
    label: teamStyle[team.id].shortLabel,
    indent: true as const,
    color: teamStyle[team.id].color,
    icon: <TeamIcon team={teamStyle[team.id].icon} size={18} />,
  })),
  { id: 'how-compared', label: 'How are scenarios compared?' },
] as const

type SectionId = (typeof sectionNavigation)[number]['id']
const sectionIds = sectionNavigation.map(({ id }) => id)

/** /scenarios/evaluation: how the six criteria evaluate the scenarios, and where to compare them. */
export default function EvaluationPage() {
  const [activeSection, setActiveSection] = useActiveSection(sectionIds, 'how-evaluated')

  return (
    <>
      <Navbar />
      <Box component="main" sx={{ bgcolor: 'base.800', color: 'common.white' }}>
        <PageHero
          image="/images/banners/evaluation/evaluation-overview.webp"
          title="Comparative Scenario Evaluation"
          summary="Six criteria examine the water quality, ecological, eco-cultural, community, recreational, and economic effects of every future scenario. Explore what each criterion measures, then compare results across scenarios."
        />
        {/* As on the story pages: from lg to xl the sections ride in a bar; from xl up they're a rail. */}
        <Box sx={{ display: { xs: 'none', lg: 'contents', xl: 'none' } }}>
          {/* Only the six criteria: the full list would run past the bar's width. */}
          <SectionBar sections={sectionNavigation.filter((item) => 'indent' in item)} sticky />
        </Box>

        <Container maxWidth={false} sx={{ width: '90dvw', px: 0, py: 0 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', xl: `${navigation.railColumn} minmax(0, 1fr)` },
              gap: { xs: jtSpacing.gap.xl, lg: 0 },
              columnGap: { xl: jtSpacing.section.md },
              alignItems: 'start',
            }}
          >
            {/* Claude structure: the six criteria sit under the evaluation step they belong to. */}
            {/* The rail's cell spans the rows beside it, so the rail stays pinned through all of them. */}
            <Box
              sx={{
                display: { lg: 'none', xl: 'block' },
                gridRow: { xl: '1 / span 2' },
                alignSelf: 'stretch',
              }}
            >
              <NavRail
                variant="page"
                items={[...sectionNavigation]}
                ariaLabel="Evaluation sections"
                activeItemId={activeSection}
                onNavigate={(id) => setActiveSection(id as SectionId)}
              />
            </Box>

            <HowEvaluatedSection />

            <HowComparedSection />
          </Box>
        </Container>
      </Box>
      <Footer />
    </>
  )
}
