import { Box, ButtonBase, Container, Typography } from '@mui/material'
import { Link } from 'react-router-dom'
import { jtSpacing, navigation } from '@/theme'
import { storyScenarios as orderedScenarios } from '@/content/scenarios'
import { focusRing } from '@/ui/focusRing'
import useScrollSpy from '@/ui/useScrollSpy'

interface StorySection {
  id: string
  label: string
}

const scrollToSection = (id: string) => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // 'instant', not 'auto': the site's global CSS makes 'auto' scroll smoothly.
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' })
}

/**
 * The story's sections from lg to xl, where a rail column would take the narrative's width:
 * one row under the scenario tabs, in the tabs' own type, the section in view in green. Sections aren't numbered;
 * numbers belong to the scenarios.
 */
function SectionBar({ sections }: { sections: StorySection[] }) {
  const activeId = useScrollSpy(sections.map((section) => section.id))

  return (
    <Box
      component="nav"
      aria-label="On this page"
      sx={{
        display: { xs: 'none', lg: 'block', xl: 'none' },
        borderTop: 1,
        borderColor: 'border.subtle',
      }}
    >
      <Container
        maxWidth={false}
        sx={{
          width: '90dvw',
          px: 0,
          display: 'flex',
          alignItems: 'center',
          gap: jtSpacing.gap.xl,
        }}
      >
        <Typography
          variant="sectionBarLabel"
          component="p"
          sx={{ flex: 'none', color: 'base.200' }}
        >
          On this page
        </Typography>
        <Box
          component="ul"
          sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', gap: jtSpacing.gap.lg }}
        >
          {sections.map((section) => {
            const active = section.id === activeId
            return (
              <li key={section.id}>
                <ButtonBase
                  onClick={() => scrollToSection(section.id)}
                  aria-current={active ? 'true' : undefined}
                  sx={{
                    minHeight: 44,
                    typography: 'sectionBarLabel',
                    whiteSpace: 'nowrap',
                    color: active ? 'primary.main' : 'base.100',
                    // The section in view is underlined along the bar's bottom edge
                    boxShadow: (theme) =>
                      active ? `inset 0 -2px 0 ${theme.palette.primary.main}` : 'none',
                    transition: 'color 200ms ease, box-shadow 200ms ease',
                    '&:hover': { color: 'primary.main' },
                    '&:focus-visible': focusRing,
                  }}
                >
                  {section.label}
                </ButtonBase>
              </li>
            )
          })}
        </Box>
      </Container>
    </Box>
  )
}

export default function StoryTabs({
  currentSlug,
  sections,
  showScenarios = true,
}: {
  currentSlug: string
  /** The story's sections, for the bar under the tabs from lg to xl. */
  sections?: StorySection[]
  /** Off for a story that isn't one of the adaptation scenarios: only its section bar shows. */
  showScenarios?: boolean
}) {
  return (
    <Box
      sx={{
        position: 'sticky',
        top: navigation.barHeight,
        zIndex: 90,
        bgcolor: 'base.700',
        borderTop: 1,
        borderBottom: 1,
        borderColor: 'border.subtle',
        boxShadow: (theme) => theme.navigation.dropdownShadow,
      }}
    >
      {showScenarios && (
        <Container
          component="nav"
          aria-label="Adaptation scenarios"
          maxWidth={false}
          sx={{
            width: '90dvw',
            px: 0,
            display: 'flex',
            justifyContent: { xs: 'flex-start', lg: 'center' },
            overflowX: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: `repeat(${orderedScenarios.length}, 1fr)`,
              width: 'max-content',
              flex: '0 0 auto',
              gap: jtSpacing.gap.xs,
            }}
          >
            {orderedScenarios.map((scenario, index) => {
              const active = scenario.slug === currentSlug
              return (
                <Box
                  key={scenario.slug}
                  component={Link}
                  to={`/scenarios/${scenario.slug}`}
                  aria-current={active ? 'page' : undefined}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'auto minmax(0, 1fr)',
                    alignItems: 'center',
                    gap: jtSpacing.gap.xs,
                    px: jtSpacing.component.sm,
                    py: jtSpacing.component.sm,
                    borderRadius: 1,
                    color: active ? 'common.black' : 'common.white',
                    bgcolor: active ? 'primary.main' : 'transparent',
                    '&:hover, &:focus-visible': {
                      bgcolor: active ? 'primary.main' : 'translucent.primaryGreen',
                      outline: 'none',
                    },
                  }}
                >
                  <Typography
                    component="span"
                    variant="numberBadge"
                    sx={{ color: active ? 'common.black' : 'primary.main' }}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </Typography>
                  <Typography component="span" variant="button" sx={{ whiteSpace: 'nowrap' }}>
                    {scenario.title}
                  </Typography>
                </Box>
              )
            })}
          </Box>
        </Container>
      )}
      {sections && <SectionBar sections={sections} />}
    </Box>
  )
}
