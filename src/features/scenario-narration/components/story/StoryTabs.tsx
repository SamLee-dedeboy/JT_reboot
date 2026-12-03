import { Box, Container, Typography } from '@mui/material'
import { Link } from 'react-router-dom'
import { jtSpacing, navigation } from '@/theme'
import { storyScenarios as orderedScenarios } from '@/content/scenarios'
import { SectionBar } from '@/ui'

interface StorySection {
  id: string
  label: string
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
      {/* The story's sections from lg to xl, where a rail column would take the narrative's width */}
      {sections && (
        <Box sx={{ display: { xs: 'none', lg: 'block', xl: 'none' } }}>
          <SectionBar sections={sections} />
        </Box>
      )}
    </Box>
  )
}
