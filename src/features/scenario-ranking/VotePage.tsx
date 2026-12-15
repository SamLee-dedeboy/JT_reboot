import { Box } from '@mui/material'
import { Navigate } from 'react-router-dom'
import { Footer, Navbar } from '@/ui'
import VoteSection from './components/by-scenario/VoteSection'
import { voteBackend } from './model/voteBackend'

/**
 * The public vote on its own page, so a workshop or an email can link straight to it. Each
 * future's ballot card carries its photo, summary and story link beside its tank, so the
 * page needs no separate primer. It has no banner: the vote's own title opens the page.
 */
export default function VotePage() {
  // A build with no vote project configured has no vote to show.
  if (!voteBackend) return <Navigate to="/scenarios/ranking" replace />

  return (
    <>
      <Navbar />
      <Box component="main" sx={{ bgcolor: 'base.800', color: 'common.white' }}>
        <VoteSection />
      </Box>
      <Footer />
    </>
  )
}
