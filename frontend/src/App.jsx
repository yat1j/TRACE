import './App.css'
import TelemetryBackground from './components/TelemetryBackground.jsx'
import ConsoleLayout from './components/layout/ConsoleLayout.jsx'
import { ConsoleProvider } from './context/ConsoleContext.jsx'
import useRouter from './hooks/useRouter.js'
import EvidencePage from './pages/EvidencePage.jsx'
import EvaluationPage from './pages/EvaluationPage.jsx'
import InvestigationPage from './pages/InvestigationPage.jsx'
import LandingPage from './pages/LandingPage.jsx'
import OverviewPage from './pages/OverviewPage.jsx'
import RemediationPage from './pages/RemediationPage.jsx'
import TopologyPage from './pages/TopologyPage.jsx'

export default function App() {
  const { pathname, searchParams, navigate } = useRouter()
  const isConsoleRoute = pathname.startsWith('/console')

  return (
    <ConsoleProvider>
      <div className="relative isolate min-h-screen bg-[#030306] text-[#F4F4F6]">
        <TelemetryBackground
          intensity={isConsoleRoute ? 'console' : 'landing'}
        />

        {!isConsoleRoute ? (
          <LandingPage onNavigate={navigate} />
        ) : (
          <ConsoleLayout currentPath={pathname} onNavigate={navigate}>
            {pathname === '/console' && <OverviewPage onNavigate={navigate} />}
            {pathname === '/console/investigate' && (
              <InvestigationPage
                searchParams={searchParams}
                onNavigate={navigate}
              />
            )}
            {pathname === '/console/topology' && (
              <TopologyPage onNavigate={navigate} />
            )}
            {pathname === '/console/evidence' && (
              <EvidencePage onNavigate={navigate} />
            )}
            {pathname === '/console/remediation' && (
              <RemediationPage onNavigate={navigate} />
            )}
            {pathname === '/console/evaluation' && (
              <EvaluationPage onNavigate={navigate} />
            )}
          </ConsoleLayout>
        )}
      </div>
    </ConsoleProvider>
  )
}
