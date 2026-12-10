// A page's sections as one row of links, for widths where a section rail column would take
// the content's width: "On this page", then each section in the tabs' own type, the section
// in view in green and underlined. A section's `barLabel`, if it has one, stands in for its
// label here so the row fits on one line. Sections aren't numbered; numbers belong to the scenarios.
// A scenario story sets it under its scenario tabs; on its own (`sticky`) it pins under the
// navbar. The page decides at which widths it shows.
import { Box, ButtonBase, Container, Typography } from '@mui/material'
import { jtSpacing, navigation } from '@/theme'
import { focusRing } from './focusRing'
import type { NavRailItem } from './NavRail'
import useScrollSpy from './useScrollSpy'

const scrollToSection = (id: string) => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // 'instant', not 'auto': the site's global CSS makes 'auto' scroll smoothly.
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' })
}

export default function SectionBar({
  sections,
  sticky = false,
  ariaLabel = 'On this page',
}: {
  sections: Pick<NavRailItem, 'id' | 'label' | 'barLabel'>[]
  /** Pin under the navbar with its own background, rather than sit inside another bar. */
  sticky?: boolean
  ariaLabel?: string
}) {
  const activeId = useScrollSpy(sections.map((section) => section.id))

  return (
    <Box
      component="nav"
      aria-label={ariaLabel}
      sx={
        sticky
          ? {
              position: 'sticky',
              top: navigation.barHeight,
              zIndex: 90,
              height: navigation.sectionBarHeight,
              bgcolor: 'base.700',
              borderTop: 1,
              borderBottom: 1,
              borderColor: 'border.subtle',
              boxShadow: (theme) => theme.navigation.dropdownShadow,
            }
          : { borderTop: 1, borderColor: 'border.subtle' }
      }
    >
      <Container
        maxWidth={false}
        sx={{
          width: '90dvw',
          px: 0,
          display: 'flex',
          alignItems: 'center',
          gap: jtSpacing.gap.xl,
          overflowX: 'auto',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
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
                  aria-label={section.label}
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
                  {section.barLabel ?? section.label}
                </ButtonBase>
              </li>
            )
          })}
        </Box>
      </Container>
    </Box>
  )
}
