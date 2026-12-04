import { useState } from 'react'
import { Eye, Menu, RefreshCw, X } from 'lucide-react'
import { useConsole } from '../../context/consoleContext.js'
import { CONSOLE_NAV_ITEMS, SCENARIOS } from '../../data/scenarios.js'
import TraceLogo from '../ui/TraceLogo.jsx'
import { Button } from '../ui/saa-s-template.tsx'

const SHORT_LABELS = {
  '/console': 'Overview',
  '/console/investigate': 'Workbench',
  '/console/topology': 'Topology',
  '/console/evidence': 'Evidence',
  '/console/remediation': 'Remediation',
  '/console/evaluation': 'Evaluation',
}

function CompactHealthPill({ simStatus, apiStatus }) {
  const simDot =
    simStatus === 'connected'
      ? 'bg-emerald-400'
      : simStatus === 'disconnected'
        ? 'bg-rose-400'
        : 'bg-zinc-500'
  const apiDot =
    apiStatus === 'connected'
      ? 'bg-emerald-400'
      : apiStatus === 'disconnected'
        ? 'bg-rose-400'
        : 'bg-zinc-500'

  return (
    <span
      title={`Simulator :8001 (${simStatus}) · Backend :8000 (${apiStatus})`}
      className="hidden items-center gap-2.5 rounded-md border border-gray-800 bg-zinc-950/90 px-2.5 py-1.5 text-[11px] text-zinc-400 md:inline-flex"
    >
      <span className="inline-flex items-center gap-1.5">
        <span className={`h-1.5 w-1.5 rounded-full ${simDot}`} aria-hidden="true" />
        <span>:8001</span>
      </span>
      <span className="text-zinc-700">·</span>
      <span className="inline-flex items-center gap-1.5">
        <span className={`h-1.5 w-1.5 rounded-full ${apiDot}`} aria-hidden="true" />
        <span>:8000</span>
      </span>
    </span>
  )
}

export default function PageHeader({ currentPath, onNavigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const {
    simulatorHealth,
    backendHealth,
    healthRefreshing,
    refreshSystemStatus,
    selectedScenario,
    selectScenario,
    isIllustrativePreview,
    loadIllustrativePreview,
    clearIllustrativePreview,
  } = useConsole()

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-800/60 bg-black/80 backdrop-blur-md">
      <nav className="mx-auto max-w-7xl px-5 py-3.5 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Brand */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="shrink-0 text-left"
              title="Back to TRACE Landing Page"
            >
              <TraceLogo size="sm" />
            </button>
          </div>

          {/* Center: Clean Horizontal Dashboard Links (matching saa-s-template) */}
          <div className="hidden items-center justify-center gap-6 lg:flex">
            {CONSOLE_NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.path
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => onNavigate(item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-[13px] transition-colors ${
                    isActive
                      ? 'font-medium text-white'
                      : 'text-white/55 hover:text-white'
                  }`}
                >
                  {SHORT_LABELS[item.path] || item.label}
                </button>
              )
            })}
          </div>

          {/* Right: Scenario + Sample Preview + Live Ports */}
          <div className="hidden items-center gap-2 sm:flex">
            <select
              aria-label="Active scenario"
              value={selectedScenario}
              onChange={(e) => selectScenario(e.target.value)}
              className="h-8 rounded-md border border-gray-800 bg-zinc-950 px-2.5 font-mono text-xs text-zinc-200 focus:border-white/30 focus:outline-none"
            >
              {SCENARIOS.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.id}
                </option>
              ))}
            </select>

            {isIllustrativePreview ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={clearIllustrativePreview}
                className="border-amber-400/35 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Exit Preview</span>
              </Button>
            ) : (
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => loadIllustrativePreview()}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sample Preview</span>
              </Button>
            )}

            <CompactHealthPill
              simStatus={simulatorHealth.status}
              apiStatus={backendHealth.status}
            />

            <button
              type="button"
              onClick={refreshSystemStatus}
              disabled={healthRefreshing}
              aria-label="Refresh backend and simulator status"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-gray-800 bg-zinc-950 text-zinc-400 transition hover:border-gray-700 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${healthRefreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-gray-800 text-white lg:hidden"
            onClick={() => setMobileMenuOpen((p) => !p)}
            aria-label="Toggle console menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="border-t border-gray-800/60 bg-black/95 px-5 py-4 backdrop-blur-md lg:hidden">
          <div className="flex flex-col gap-2">
            {CONSOLE_NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.path
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    onNavigate(item.path)
                  }}
                  className={`py-2 text-left text-sm transition-colors ${
                    isActive ? 'font-medium text-white' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-gray-800/60 pt-3">
              <select
                aria-label="Active scenario mobile"
                value={selectedScenario}
                onChange={(e) => selectScenario(e.target.value)}
                className="h-8 flex-1 rounded-md border border-gray-800 bg-zinc-950 px-2.5 font-mono text-xs text-zinc-200"
              >
                {SCENARIOS.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.id}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => {
                  setMobileMenuOpen(false)
                  if (isIllustrativePreview) clearIllustrativePreview()
                  else loadIllustrativePreview()
                }}
              >
                {isIllustrativePreview ? 'Exit Preview' : 'Sample Preview'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
