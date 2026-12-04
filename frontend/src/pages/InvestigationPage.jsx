import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react'
import { useConsole } from '../context/consoleContext.js'
import { SCENARIOS } from '../data/scenarios.js'
import DashboardHeroBand from '../components/layout/DashboardHeroBand.jsx'
import DiagnosisPanel from '../components/investigation/DiagnosisPanel.jsx'
import ScenarioSelector from '../components/investigation/ScenarioSelector.jsx'
import ToolTrace from '../components/investigation/ToolTrace.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import MorphOrb from '../components/ui/ai-thiking-orb-and-input.tsx'
import { Button } from '../components/ui/saa-s-template.tsx'

function formatOrbAnswer(res) {
  if (!res) {
    return 'Backends (:8000 / :8001) unreachable. Start services or toggle Sample Preview.'
  }
  const prefix =
    res.status === 'degraded_fallback' || res.is_ai_generated === false
      ? 'Fallback triage'
      : res._is_illustrative_preview
        ? 'Sample preview'
        : 'Root cause'
  const svc = res.root_cause_service || 'unknown'
  const conf =
    res.confidence_score != null ? ` (${res.confidence_score}% confidence)` : ''
  return `${prefix} -> ${svc}${conf}: ${res.root_cause_title || 'Completed.'}`
}

export default function InvestigationPage({ searchParams, onNavigate }) {
  const {
    selectedScenario,
    selectScenario,
    alertTitle,
    setAlertTitle,
    alertTitleEdited,
    resetAlertTitleToDefault,
    simulate429,
    setSimulate429,
    missingMetric,
    setMissingMetric,
    investigationState,
    investigationPhase,
    investigationError,
    investigation,
    isIllustrativePreview,
    loadIllustrativePreview,
    activeCitationId,
    setActiveCitationId,
    triggerInvestigation,
    backendHealth,
  } = useConsole()

  const [orbOpen, setOrbOpen] = useState(true)
  const [orbPhase, setOrbPhase] = useState('idle')
  const [externalRun, setExternalRun] = useState(null)
  const runCounterRef = useRef(0)

  const queryScenario = searchParams?.get('scenario')
  useEffect(() => {
    if (queryScenario && SCENARIOS.some((s) => s.id === queryScenario)) {
      selectScenario(queryScenario, { preserveAlertIfEdited: true })
    }
  }, [queryScenario, selectScenario])

  const isRunning =
    investigationState === 'injecting' || investigationState === 'investigating'

  const handleRunFromSelector = () => {
    const promise = triggerInvestigation().then((res) => formatOrbAnswer(res))
    if (orbOpen) {
      runCounterRef.current += 1
      setExternalRun({
        id: runCounterRef.current,
        prompt: alertTitle || selectedScenario,
        promise,
      })
    }
  }

  const handleOrbSubmit = async (promptText) => {
    const res = await triggerInvestigation(null, { alertOverride: promptText })
    return formatOrbAnswer(res)
  }

  return (
    <div className="space-y-10 animate-in fade-in">
      <DashboardHeroBand
        badgeText="Bounded Gemini Loop · 4 Read-only Tools · Max 6 Turns"
        badgeActionLabel="Inspect Topology"
        onBadgeAction={() => onNavigate('/console/topology')}
        title="Investigation Workbench"
        description="Seed deterministic telemetry, watch Gemini correlate metrics, logs, traces, and diffs, and review epistemic citations before action."
        actions={
          <>
            <Button
              type="button"
              variant="gradient"
              size="lg"
              disabled={isRunning}
              onClick={handleRunFromSelector}
              className="rounded-lg"
            >
              {isRunning ? 'Running Investigation...' : 'Run Investigation'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => setOrbOpen((p) => !p)}
              className="rounded-lg"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#7C8DFF]" aria-hidden="true" />
              <span>{orbOpen ? 'Hide Thinking Orb' : 'Show Thinking Orb'}</span>
              {orbOpen ? (
                <ChevronUp className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
              )}
            </Button>
          </>
        }
      />

      {investigationState === 'error' && investigationError && (
        <ErrorState
          title="Investigation request failed"
          message={investigationError}
          onRetry={handleRunFromSelector}
          retryLabel="Retry Live Investigation"
        />
      )}

      {/* Luminous Spotlight Framing with Balanced 2-Row Symmetrical Grid */}
      <div className="saas-spotlight-frame space-y-5">
        <div className="relative z-10 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <div className={orbOpen ? 'lg:col-span-5' : 'lg:col-span-12'}>
            <ScenarioSelector
              selectedScenario={selectedScenario}
              onSelectScenario={(id) => selectScenario(id)}
              alertTitle={alertTitle}
              onAlertTitleChange={setAlertTitle}
              alertTitleEdited={alertTitleEdited}
              onResetAlertTitle={resetAlertTitleToDefault}
              simulate429={simulate429}
              onToggle429={setSimulate429}
              missingMetric={missingMetric}
              onToggleMissingMetric={setMissingMetric}
              isRunning={isRunning}
              phaseText={investigationPhase}
              isIllustrativePreview={isIllustrativePreview}
              onRunInvestigation={handleRunFromSelector}
              onLoadPreview={() => loadIllustrativePreview()}
            />
          </div>

          {orbOpen && (
            <section
              aria-labelledby="thinking-orb-heading"
              className="saas-card flex h-full flex-col overflow-hidden rounded-xl lg:col-span-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-5 py-3">
                <div className="flex items-center gap-2">
                  <Sparkles
                    className="h-3.5 w-3.5 text-[#7C8DFF]"
                    aria-hidden="true"
                  />
                  <h3
                    id="thinking-orb-heading"
                    className="text-sm font-medium text-white"
                  >
                    Gemini Investigation Assistant
                  </h3>
                  <span className="hidden font-mono text-[11px] text-zinc-500 sm:inline">
                    · {backendHealth?.data?.model || 'gemini-3.8-flash'}
                  </span>
                </div>
                <span className="rounded border border-white/[0.08] bg-black px-2 py-0.5 font-mono text-[10.5px] text-zinc-400">
                  orb:{orbPhase}
                </span>
              </div>

              <div className="flex-1 min-h-[410px] w-full bg-black">
                <MorphOrb
                  onSubmit={handleOrbSubmit}
                  minThinkMs={2200}
                  placeholder={`Ask TRACE about ${selectedScenario} or enter an alert prompt…`}
                  answerTitle="Investigation Summary"
                  labels={['Injecting', 'Querying', 'Correlating', 'Composing']}
                  externalRun={externalRun}
                  onPhaseChange={setOrbPhase}
                />
              </div>
            </section>
          )}
        </div>

        <div className="relative z-10 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ToolTrace
              investigation={investigation}
              isRunning={isRunning}
              phaseText={investigationPhase}
              onLoadPreview={() => loadIllustrativePreview()}
            />
          </div>

          <div className="lg:col-span-7">
            <DiagnosisPanel
              investigation={investigation}
              activeCitationId={activeCitationId}
              onSelectCitation={setActiveCitationId}
              onNavigate={onNavigate}
              onLoadPreview={() => loadIllustrativePreview()}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
