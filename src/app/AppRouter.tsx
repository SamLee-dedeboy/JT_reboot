import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import HomePage from '../features/home/HomePage'
import ProjectDocumentation from '../features/repository/ProjectDocumentation'
import Resources from '../features/repository/Resources'
import ServiceLearning from '../features/repository/ServiceLearning'
import ScenarioPlanningPage from '../features/background/ScenarioPlanningPage'
import AboutPage from '../features/background/AboutPage'
import LandingPage from '../features/scenario-narration/LandingPage'
import BackgroundPage from '../features/scenario-narration/BackgroundPage'
import KeyParametersPage from '../features/scenario-narration/KeyParametersPage'
import StoryPage from '../features/scenario-narration/StoryPage'
import MethodPage from '../features/scenario-modeling/MethodPage'
import SalinityPage from '../features/scenario-modeling/SalinityPage'

const ScenarioExplorerPage = lazy(
  () => import('../features/scenario-explorer/ScenarioExplorerPage'),
)
const UpstreamRestorationPage = lazy(() => import('../features/watershed/UpstreamRestorationPage'))
const CoDesignDashboard = lazy(() => import('../features/co-design/CoDesignDashboard'))
const CriterionPage = lazy(() => import('../features/scenario-methodology/CriterionPage'))
const RankingPage = lazy(() => import('../features/scenario-ranking/RankingPage'))
const VotePage = lazy(() => import('../features/scenario-ranking/VotePage'))
const EvaluationPage = lazy(() => import('../features/scenario-methodology/EvaluationPage'))
const FamiliesPage = lazy(() => import('../features/scenario-methodology/FamiliesPage'))
const GovernancePage = lazy(() => import('../features/governance/GovernancePage'))

const deferred = (element: React.ReactNode) => <Suspense fallback={null}>{element}</Suspense>

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/scenarios" element={<LandingPage />} />
      <Route path="/scenarios/background-context" element={<BackgroundPage />} />
      <Route path="/scenarios/key-parameters" element={<KeyParametersPage />} />
      <Route path="/scenarios/modeling" element={<SalinityPage />} />
      <Route path="/scenarios/modeling/method" element={<MethodPage />} />
      <Route path="/scenarios/evaluation" element={deferred(<EvaluationPage />)} />
      <Route path="/scenarios/evaluation/families" element={deferred(<FamiliesPage />)} />
      <Route path="/scenarios/evaluation/:teamId" element={deferred(<CriterionPage />)} />
      <Route path="/scenarios/ranking" element={deferred(<RankingPage />)} />
      <Route path="/scenarios/ranking/vote" element={deferred(<VotePage />)} />
      <Route path="/scenarios/ranking/:view" element={deferred(<RankingPage />)} />
      <Route path="/scenarios/:scenarioSlug" element={<StoryPage />} />
      <Route path="/pages/project-documentation" element={<ProjectDocumentation />} />
      <Route path="/pages/service-learning" element={<ServiceLearning />} />
      <Route path="/pages/resources" element={<Resources />} />
      <Route path="/pages/scenario-planning" element={<ScenarioPlanningPage />} />
      <Route path="/pages/about-us" element={<AboutPage />} />
      <Route path="/pages/governance" element={deferred(<GovernancePage />)} />
      <Route
        path="/pages/scenario-explorer"
        element={deferred(<ScenarioExplorerPage enableDateHighlights publicModesOnly />)}
      />
      <Route path="/pages/co-design-dashboard/*" element={deferred(<CoDesignDashboard />)} />
      <Route path="/pages/watershed" element={deferred(<UpstreamRestorationPage />)} />
      {/* Any URL the site no longer has (or never had) goes home. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
