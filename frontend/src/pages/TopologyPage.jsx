import { useState } from 'react'
import { ArrowRight, GitBranch } from 'lucide-react'
import { useConsole } from '../context/consoleContext.js'
import { TOPOLOGY_EDGES, TOPOLOGY_SERVICES } from '../data/scenarios.js'
import DashboardHeroBand from '../components/layout/DashboardHeroBand.jsx'
import TelemetryChart from '../components/charts/TelemetryChart.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import RedactedSnippet from '../components/ui/RedactedSnippet.jsx'
import { Button } from '../components/ui/saa-s-template.tsx'

function getServiceStatus(serviceId, investigation) {
  if (!investigation) {
    return serviceId === 'api-gateway' ? 'entry' : 'unavailable'
  }
  if (investigation.root_cause_service === serviceId) {
    return 'root_cause'
  }
  const ruledOut = (investigation.ruled_out_causes || []).some(
    (rc) => rc.service === serviceId,
  )
  if (ruledOut) {
    return 'ruled_out'
  }
  const hasGap =
    (investigation.observability_gaps || []).length > 0 &&
    (investigation.status === 'degraded_fallback' ||
      investigation.is_ai_generated === false)
  if (hasGap) {
    return 'unavailable'
  }
  if (serviceId === 'api-gateway') {
    return 'entry'
  }
  return 'downstream'
}

const STATUS_STYLE = {
  entry: { stroke: '#7C8DFF', dot: '#7C8DFF', label: 'Entry Service' },
  root_cause: { stroke: '#F87171', dot: '#F87171', label: 'Root-Cause Candidate' },
  ruled_out: { stroke: '#34D399', dot: '#34D399', label: 'Healthy / Ruled Out' },
  downstream: { stroke: '#22D3EE', dot: '#22D3EE', label: 'Downstream Dependency' },
  unavailable: { stroke: '#FBBF24', dot: '#FBBF24', label: 'Insufficient Evidence' },
}

export default function TopologyPage({ onNavigate }) {
  const {
    investigation,
    selectedScenario,
    isIllustrativePreview,
    loadIllustrativePreview,
  } = useConsole()
  const [selectedServiceId, setSelectedServiceId] = useState('order-service')

  const selectedService =
    TOPOLOGY_SERVICES.find((s) => s.id === selectedServiceId) ||
    TOPOLOGY_SERVICES[0]

  const hasScenarioMismatch =
    Boolean(investigation) && investigation.scenario_id !== selectedScenario

  const serviceCitations = (investigation?.citations || []).filter(
    (c) => c.service === selectedService.id,
  )
  const serviceRuledOut = (investigation?.ruled_out_causes || []).find(
    (rc) => rc.service === selectedService.id,
  )
  const serviceTraceSteps = (investigation?.investigation_trace || []).filter(
    (step) => {
      const argsStr = JSON.stringify(step.args || {})
      return (
        argsStr.includes(selectedService.id) ||
        String(step.result_summary || '').includes(selectedService.id)
      )
    },
  )

  const rootCauseService = investigation?.root_cause_service || null
  const isRootPathEdge = (edge) => {
    if (!rootCauseService) return false
    if (rootCauseService === 'auth-service') {
      return edge.from === 'api-gateway' && edge.to === 'auth-service'
    }
    if (rootCauseService === 'order-service') {
      return edge.from === 'api-gateway' && edge.to === 'order-service'
    }
    if (rootCauseService === 'payment-service') {
      return (
        (edge.from === 'api-gateway' && edge.to === 'order-service') ||
        (edge.from === 'order-service' && edge.to === 'payment-service')
      )
    }
    if (rootCauseService === 'inventory-service') {
      return (
        (edge.from === 'api-gateway' && edge.to === 'order-service') ||
        (edge.from === 'order-service' && edge.to === 'inventory-service')
      )
    }
    return false
  }

  return (
    <div className="space-y-10 animate-in fade-in">
      <DashboardHeroBand
        badgeText="5-Service Microservice Call Graph"
        badgeActionLabel="Evidence Explorer"
        onBadgeAction={() => onNavigate('/console/evidence')}
        title="Synthetic Service Topology"
        description="Fixed 5-service simulated dependency graph highlighting active causal fault edges, healthy ruled-out nodes, and tagged citations."
        actions={
          investigation ? (
            <span
              className={`rounded-lg border px-3.5 py-2 font-mono text-xs ${
                hasScenarioMismatch
                  ? 'border-amber-400/35 bg-amber-400/10 text-amber-200'
                  : 'border-white/[0.1] bg-zinc-950 text-zinc-200'
              }`}
            >
              {isIllustrativePreview ? 'ILLUSTRATIVE: ' : 'Linked: '}
              {investigation.scenario_id}
            </span>
          ) : (
            <Button
              type="button"
              variant="gradient"
              size="lg"
              onClick={() => loadIllustrativePreview()}
              className="rounded-lg"
            >
              Preview Sample Topology
            </Button>
          )
        }
      />

      <div className="saas-spotlight-frame">
        <div className="relative z-10 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <section
            aria-labelledby="topology-graph-heading"
            className="saas-card flex h-full flex-col rounded-xl p-5 lg:col-span-7"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h2
                id="topology-graph-heading"
                className="text-sm font-medium text-white"
              >
                Dependency Graph
              </h2>
              <span className="text-xs text-zinc-500">
                Click any service node to inspect evidence
              </span>
            </div>

            <div className="saas-dot-grid mt-4 flex flex-1 items-center justify-center overflow-x-auto rounded-md border border-white/[0.08] bg-black p-4">
              <svg
                viewBox="0 0 820 380"
                className="h-auto min-w-[540px] w-full"
                role="img"
                aria-label="Synthetic microservice topology graph"
              >
                <defs>
                  <marker
                    id="arrow-default"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(161,161,170,0.45)" />
                  </marker>
                  <marker
                    id="arrow-causal"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#F87171" />
                  </marker>
                </defs>

                {TOPOLOGY_EDGES.map((edge) => {
                  const from = TOPOLOGY_SERVICES.find((s) => s.id === edge.from)
                  const to = TOPOLOGY_SERVICES.find((s) => s.id === edge.to)
                  const x1 = from.x + 170
                  const y1 = from.y + 34
                  const x2 = to.x - 4
                  const y2 = to.y + 34
                  const cx1 = x1 + (x2 - x1) * 0.5
                  const cx2 = x1 + (x2 - x1) * 0.5
                  const causal = isRootPathEdge(edge)
                  const pathD = `M ${x1} ${y1} C ${cx1} ${y1}, ${cx2} ${y2}, ${x2} ${y2}`
                  return (
                    <g key={edge.id}>
                      <path
                        d={pathD}
                        fill="none"
                        stroke={causal ? '#F87171' : 'rgba(161, 161, 170, 0.32)'}
                        strokeWidth={causal ? '2.2' : '1.4'}
                        strokeDasharray={causal ? undefined : '4 4'}
                        markerEnd={
                          causal ? 'url(#arrow-causal)' : 'url(#arrow-default)'
                        }
                      />
                      {causal && (
                        <circle r="3.2" fill="#FCA5A5" className="motion-reduce:hidden">
                          <animateMotion dur="2.4s" repeatCount="indefinite" path={pathD} />
                        </circle>
                      )}
                    </g>
                  )
                })}

                {TOPOLOGY_SERVICES.map((svc) => {
                  const statusKey = getServiceStatus(svc.id, investigation)
                  const style = STATUS_STYLE[statusKey]
                  const isSelected = selectedService.id === svc.id
                  return (
                    <g
                      key={svc.id}
                      transform={`translate(${svc.x}, ${svc.y})`}
                      onClick={() => setSelectedServiceId(svc.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedServiceId(svc.id)
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect ${svc.id} (${style.label})`}
                      className="cursor-pointer focus:outline-none"
                    >
                      <rect
                        width="170"
                        height="68"
                        rx="6"
                        fill={isSelected ? '#14141D' : '#09090D'}
                        stroke={style.stroke}
                        strokeWidth={isSelected ? '2' : '1.2'}
                      />
                      <circle cx="15" cy="19" r="3.5" fill={style.dot} />
                      <text
                        x="25"
                        y="22"
                        fill="#71717A"
                        fontSize="9.5"
                        fontFamily="Inter, sans-serif"
                      >
                        {svc.role}
                      </text>
                      <text
                        x="14"
                        y="42"
                        fill="#F4F4F5"
                        fontSize="13"
                        fontWeight="600"
                        fontFamily="Inter, sans-serif"
                      >
                        {svc.id}
                      </text>
                      <text
                        x="14"
                        y="57"
                        fill={style.dot}
                        fontSize="10"
                        fontFamily="Inter, sans-serif"
                      >
                        {style.label}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-zinc-400">
              {Object.values(STATUS_STYLE).map((item) => (
                <span key={item.label} className="inline-flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.dot }}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
              ))}
            </div>
          </section>

          <aside
            aria-labelledby="node-inspector-heading"
            className="saas-card flex h-full flex-col gap-4 rounded-xl p-5 lg:col-span-5"
          >
            <div className="border-b border-white/[0.08] pb-3">
              <div className="text-xs text-zinc-500">{selectedService.role}</div>
              <h2
                id="node-inspector-heading"
                className="mt-0.5 font-mono text-base font-semibold text-white"
              >
                {selectedService.id}
              </h2>
            </div>

            <p className="text-xs leading-relaxed text-zinc-400">
              {selectedService.description}
            </p>

            {!investigation ? (
              <div className="flex flex-1 flex-col justify-center">
                <EmptyState
                  icon={GitBranch}
                  title="No active investigation"
                  description="Run an investigation or load a sample preview to inspect citations and ruled-out findings for this service."
                  action={
                    <div className="flex flex-wrap justify-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => loadIllustrativePreview()}
                      >
                        Preview Sample
                      </Button>
                      <Button
                        type="button"
                        variant="gradient"
                        size="sm"
                        onClick={() => onNavigate('/console/investigate')}
                      >
                        <span>Workbench</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  }
                />
              </div>
            ) : (
              <div className="space-y-4">
                {investigation.root_cause_service === selectedService.id && (
                  <>
                    <div className="rounded-md border border-rose-500/35 bg-rose-500/[0.08] p-3.5 text-xs">
                      <div className="font-semibold text-rose-300">
                        Root-Cause Candidate
                      </div>
                      <div className="mt-1 text-zinc-100">
                        {investigation.root_cause_title}
                      </div>
                    </div>
                    {investigation.scenario_id && (
                      <TelemetryChart scenarioId={investigation.scenario_id} />
                    )}
                  </>
                )}

                {serviceRuledOut && (
                  <div className="rounded-md border border-emerald-500/30 bg-emerald-500/[0.06] p-3.5 text-xs">
                    <div className="font-semibold text-emerald-300">Ruled Out</div>
                    <p className="mt-1 text-zinc-200">{serviceRuledOut.reason}</p>
                  </div>
                )}

                <div>
                  <div className="text-xs font-medium text-zinc-300">
                    Citations ({serviceCitations.length})
                  </div>
                  {serviceCitations.length === 0 ? (
                    <p className="mt-1.5 text-xs text-zinc-500">
                      No citations tagged to {selectedService.id}.
                    </p>
                  ) : (
                    <div className="saas-subcard mt-2 divide-y divide-white/[0.06] rounded-md">
                      {serviceCitations.map((cit) => (
                        <div key={cit.id} className="p-3 text-xs">
                          <div className="flex justify-between font-mono text-[11px]">
                            <span className="text-[#7C8DFF]">{cit.id}</span>
                            <span className="text-zinc-500">{cit.reference}</span>
                          </div>
                          <div className="mt-1 font-mono text-[11px] text-zinc-200">
                            <RedactedSnippet text={cit.snippet} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div className="text-xs font-medium text-zinc-300">
                    Tool Trace Mentions ({serviceTraceSteps.length})
                  </div>
                  {serviceTraceSteps.length === 0 ? (
                    <p className="mt-1.5 text-xs text-zinc-500">
                      No tool calls referenced {selectedService.id}.
                    </p>
                  ) : (
                    <div className="saas-subcard mt-2 divide-y divide-white/[0.06] rounded-md">
                      {serviceTraceSteps.map((step, idx) => (
                        <div key={`${step.tool_name}-${idx}`} className="p-3 text-xs">
                          <div className="font-mono text-[11px] text-zinc-200">
                            #{step.step_num ?? idx + 1} · {step.tool_name}
                          </div>
                          <p className="mt-1 text-zinc-400">
                            {step.result_summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}
