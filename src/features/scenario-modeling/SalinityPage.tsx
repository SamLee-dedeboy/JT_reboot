import { Box, Container } from '@mui/material'
import { jtSpacing } from '@/theme'
import { Footer, Navbar, PageHero } from '@/ui'
import MethodLinkSection from './components/salinity/MethodLinkSection'
import ModeledSalinitySection from './components/salinity/ModeledSalinitySection'
import NextStepSection from './components/salinity/NextStepSection'
import SaltierFresherTitle from './components/shared/SaltierFresherTitle'

/** /scenarios/modeling: where and when salinity changes under each modeled future. */
export default function SalinityPage() {
  return (
    <>
      <Navbar />
      <Box component="main" sx={{ bgcolor: 'base.800', color: 'common.white' }}>
        <PageHero
          title={<SaltierFresherTitle />}
          summary="See which places in the Delta get saltier or fresher under each outflow variation and adaptation scenario, in which seasons and water years, with and without sea level rise."
          summaryVariant="body1"
          image="/images/scenarios/web/cover.webp"
        />

        <Container maxWidth={false} sx={{ width: '90dvw', px: 0, py: 0 }}>
          {/* The results lead; the method and the next step follow as two cards. */}
          <ModeledSalinitySection />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
              gap: jtSpacing.gap.lg,
              py: { xs: jtSpacing.section.sm, md: jtSpacing.section.md },
            }}
          >
            <MethodLinkSection />
            <NextStepSection />
          </Box>
        </Container>
      </Box>
      <Footer />
    </>
  )
}
