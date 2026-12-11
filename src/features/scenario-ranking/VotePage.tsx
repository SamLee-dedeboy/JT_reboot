import { Box } from '@mui/material'
import { Navigate } from 'react-router-dom'
import { Footer, Navbar, PageHero } from '@/ui'
import VoteSection from './components/by-scenario/VoteSection'
import { voteBackend } from './model/voteBackend'

/**
 * The public vote on its own page, so a workshop or an email can link straight to it. Each
 * future's ballot card carries its photo, summary and story link beside its tank, so the
 * page needs no separate primer.
 */
export default function VotePage() {
  // A build with no vote project configured has no vote to show.
  if (!voteBackend) return <Navigate to="/scenarios/ranking" replace />

  return (
    <>
      <Navbar />
      <Box component="main" sx={{ bgcolor: 'base.800', color: 'common.white' }}>
        <PageHero
          crumbs={[{ label: 'Scenario Ranking', to: '/scenarios/ranking' }]}
          title="Pour your jar"
          summary="Six possible futures for the Delta, one jar of fresh water. Read what each future is, then send your water to the ones you would choose."
        />
        <VoteSection />
      </Box>
      <Footer />
    </>
  )
}
