import { Eye, Play, Server, Activity, ShieldCheck } from 'lucide-react'
import { useConsole } from '../context/consoleContext.js'
import { SCENARIOS, getScenarioById } from '../data/scenarios.js'
import DashboardHeroBand from '../components/layout/DashboardHeroBand.jsx'
import TelemetryChart from '../components/charts/TelemetryChart.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { Button } from '../components/ui/saa-s-template.tsx'

export default function OverviewPage({ onNavigate }) {
  const {
    simulatorHealth,
    backendHealth,
    simulatorCatalog,
    selectedScenario,
    selectScenario,
    investigation,
    investigationState,
    isIllustrativePreview,
    loadIllustrativePreview,
    gateState,
  } = useConsole()

  const activeSimScenario = simulatorCatalog?.active_scenario || null
  const activeSimState = simulatorCatalog?.active_state || null
  const activeScenarioObj = getScenarioById(activeSimScenario || selectedScenario)

  const handleOpenScenario = (scenarioId) => {
    selectScenario(scenarioId)
    onNavigate(`/console/investigate?scenario=${encodeURIComponent(scenarioId)}`)
  }

  const handlePreviewScenario = (scenarioId) => {
    loadIllustrativePreview(scenarioId)
    onNavigate(`/console/investigate?scenario=${encodeURIComponent(scenarioId)}`)
  }

  return (
    <div className="space-y-10 animate-in fade-in">
      <DashboardHeroBand
        badgeText="TRACE Incident Intelligence Console"
        badgeActionLabel="Open Workbench"
        onBadgeAction={() => onNavigate('/console/investigate')}
        title="Incident Operations Overview"
        description="Verify simulator and Gemini API health, inspect deterministic scenarios, or launch a bounded 6-turn root-cause investigation."
        actions={
          <>
            <Button
              type="button"
              variant="gradient"
              size="lg"
              onClick={() => onNavigate('/console/investigate')}
              className="rounded-lg"
            >
              Start Investigation
            </Button>
            {!isIllustrativePreview && (
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={() => loadIllustrativePreview()}
                className="rounded-lg"
              >
                <Eye className="h-3.5 w-3.5 text-[#7C8DFF]" aria-hidden="true" />
                <span>Load Sample Preview</span>
              </Button>
            )}
          </>
        }
      />

      {/* Luminous Spotlight Stage (clean single-layer card alignment) */}
      <div className="saas-spotlight-frame space-y-6">
        {/* 4 Equal-Height KPI Cards */}
        <div className="relative z-10 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="saas-card flex h-full flex-col justify-between rounded-xl p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Fault Simulator</span>
              <Server className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
            </div>
            <div className="mt-3 flex items-center gap-2 text-base font-medium text-white">
              <span
                className={`h-2 w-2 rounded-full ${
                  simulatorHealth.status === 'connected'
                    ? 'bg-emerald-400'
                    : simulatorHealth.status === 'disconnected'
                      ? 'bg-rose-400'
                      : 'bg-zinc-500'
                }`}
              />
              <span>
                {simulatorHealth.status === 'connected'
                  ? 'Connected (:8001)'
                  : simulatorHealth.status === 'disconnected'
                    ? 'Disconnected'
                    : 'Checking...'}
              </span>
            </div>
            <div className="mt-2 font-mono text-[11px] text-zinc-500">
              {simulatorHealth.status === 'connected'
                ? `state: ${simulatorHealth.data?.active_state || 'uninitialized'}`
                : 'POST /inject/{scenario_id}'}
            </div>
          </div>

          <div className="saas-card flex h-full flex-col justify-between rounded-xl p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Investigation Backend</span>
              <Activity className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
            </div>
            <div className="mt-3 flex items-center gap-2 text-base font-medium text-white">
              <span
                className={`h-2 w-2 rounded-full ${
                  backendHealth.status === 'connected'
                    ? 'bg-emerald-400'
                    : backendHealth.status === 'disconnected'
                      ? 'bg-rose-400'
                      : 'bg-zinc-500'
                }`}
              />
              <span>
                {backendHealth.status === 'connected'
                  ? 'Connected (:8000)'
                  : backendHealth.status === 'disconnected'
                    ? 'Disconnected'
                    : 'Checking...'}
              </span>
            </div>
            <div className="mt-2 font-mono text-[11px] text-zinc-500">
              {backendHealth.status === 'connected'
                ? backendHealth.data?.model || 'gemini-3.8-flash'
                : 'POST /api/investigate'}
            </div>
          </div>

          <div className="saas-card flex h-full flex-col justify-between rounded-xl p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Selected Scenario</span>
              <span className="font-mono text-[11px] text-[#7C8DFF]">
                {selectedScenario}
              </span>
            </div>
            <div className="mt-3 truncate text-base font-medium text-white">
              {activeScenarioObj.name}
            </div>
            <div className="mt-2 font-mono text-[11px] text-zinc-500">
              {activeSimScenario
                ? `Simulator: ${activeSimScenario} (${activeSimState || 'active'})`
                : `Target: ${activeScenarioObj.targetService}`}
            </div>
          </div>

          <div className="saas-card flex h-full flex-col justify-between rounded-xl p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Investigation &amp; Gate</span>
              <ShieldCheck className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
            </div>
            <div className="mt-3 text-base font-medium text-white">
              {!investigation
                ? 'Ready for Scenario'
                : isIllustrativePreview
                  ? 'Illustrative Preview'
                  : investigationState === 'degraded_fallback'
                    ? 'Non-AI Fallback'
                    : `Cause: ${investigation.root_cause_service}`}
            </div>
            <div className="mt-2 font-mono text-[11px] text-zinc-500">
              {investigation
                ? `confidence ${investigation.confidence_score}% · gate ${gateState}`
                : 'No session run yet'}
            </div>
          </div>
        </div>

        {/* 3 Equal-Height Scenario Cards */}
        <section aria-labelledby="scenarios-grid-heading" className="relative z-10">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2
              id="scenarios-grid-heading"
              className="text-sm font-medium text-zinc-100"
            >
              Synthetic Fault Scenarios
            </h2>
            <span className="text-xs text-zinc-500">
              Documented baseline vs. incident profiles
            </span>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
            {SCENARIOS.map((sc) => {
              const isSelected = selectedScenario === sc.id
              return (
                <div
                  key={sc.id}
                  className={`saas-card flex h-full flex-col justify-between rounded-xl p-5 transition ${
                    isSelected ? 'border-white/30' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-[#7C8DFF]">
                        {sc.id}
                      </span>
                      <span className="rounded border border-white/[0.08] bg-black px-2 py-0.5 font-mono text-[10.5px] text-zinc-300">
                        {sc.targetService}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-medium text-white">
                      {sc.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      {sc.summary}
                    </p>

                    <div className="mt-4">
                      <TelemetryChart scenarioId={sc.id} />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-white/[0.08] pt-4">
                    <Button
                      type="button"
                      variant="gradient"
                      size="sm"
                      onClick={() => handleOpenScenario(sc.id)}
                      className="flex-1"
                    >
                      <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>Open Workbench</span>
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handlePreviewScenario(sc.id)}
                    >
                      Preview
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Bottom Symmetrical Split: Service Topology + Active Investigation Summary */}
        <div className="relative z-10 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
          <section className="saas-card flex h-full flex-col justify-between rounded-xl p-5 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-white">
                Service Topology Map
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('/console/topology')}
                className="text-xs font-medium text-[#7C8DFF] hover:text-white"
              >
                Inspect full graph &rarr;
              </button>
            </div>

            <div className="saas-dot-grid mt-4 flex flex-1 items-center rounded-md border border-white/[0.08] bg-black p-4">
              <svg viewBox="0 0 380 140" className="h-auto w-full" aria-hidden="true">
                <line x1="92" y1="70" x2="162" y2="34" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
                <line x1="92" y1="70" x2="162" y2="106" stroke="#7C8DFF" strokeWidth="1.5" />
                <line x1="242" y1="106" x2="290" y2="48" stroke="rgba(255,255,255,0.15)" strokeWidth="1.2" strokeDasharray="3 3" />
                <line x1="242" y1="106" x2="290" y2="112" stroke="rgba(34,211,238,0.45)" strokeWidth="1.4" />

                {[
                  { id: 'api-gateway', label: 'api-gateway', x: 14, y: 55, w: 78 },
                  { id: 'auth-service', label: 'auth-service', x: 162, y: 19, w: 80 },
                  { id: 'order-service', label: 'order-service', x: 162, y: 91, w: 80 },
                  { id: 'inventory-service', label: 'inventory-svc', x: 290, y: 33, w: 80 },
                  { id: 'payment-service', label: 'payment-svc', x: 290, y: 97, w: 80 },
                ].map((n) => {
                  const isRoot = investigation?.root_cause_service === n.id
                  return (
                    <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
                      <rect
                        width={n.w}
                        height="30"
                        rx="5"
                        fill="#09090D"
                        stroke={isRoot ? '#F87171' : 'rgba(255,255,255,0.15)'}
                      />
                      <text
                        x={n.w / 2}
                        y="18"
                        textAnchor="middle"
                        fill={isRoot ? '#FCA5A5' : '#E4E4E7'}
                        fontSize="8.5"
                        fontFamily="Inter, sans-serif"
                      >
                        {n.label}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
          </section>

          <section className="saas-card flex h-full flex-col justify-between rounded-xl p-5 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-white">
                Active Session Summary
              </h2>
              {investigation && (
                <span className="rounded border border-white/[0.08] bg-black px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                  {isIllustrativePreview ? 'ILLUSTRATIVE PREVIEW' : investigation.scenario_id}
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-1 flex-col justify-center">
              {!investigation ? (
                <EmptyState
                  icon={Activity}
                  title="Console ready for the next scenario"
                  description="Run a live investigation when :8000 and :8001 are online, or click Load Sample Preview to inspect the full SaaS workflow."
                  action={
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => loadIllustrativePreview()}
                    >
                      Load Sample Preview
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-4">
                  <div className="saas-subcard rounded-md p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="font-mono text-xs text-rose-400">
                          {investigation.root_cause_service}
                        </div>
                        <div className="mt-1 text-sm font-medium text-white">
                          {investigation.root_cause_title}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                          {investigation.uncertainty_reason}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-xs text-zinc-500">Confidence</div>
                        <div className="font-mono text-xl font-semibold text-white tabular-nums">
                          {investigation.confidence_score}%
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="text-zinc-400">
                      {investigation.citations?.length || 0} evidence citations ·{' '}
                      {investigation.investigation_trace?.length || 0} tool calls
                    </span>
                    <div className="flex gap-2.5">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => onNavigate('/console/evidence')}
                      >
                        Evidence Explorer
                      </Button>
                      <Button
                        type="button"
                        variant="gradient"
                        size="sm"
                        onClick={() => onNavigate('/console/remediation')}
                      >
                        Remediation Review
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
