import { useMemo, useState } from 'react'
import { ArrowLeft, ChevronDown, ChevronRight, FileSearch, Search, Wrench } from 'lucide-react'
import { useConsole } from '../context/consoleContext.js'
import DashboardHeroBand from '../components/layout/DashboardHeroBand.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import RedactedSnippet from '../components/ui/RedactedSnippet.jsx'
import { Button } from '../components/ui/saa-s-template.tsx'

const SOURCE_VIEWS = [
  { id: 'all', label: 'All Evidence' },
  { id: 'metric', label: 'Metrics' },
  { id: 'log', label: 'Logs' },
  { id: 'trace', label: 'Traces' },
  { id: 'change', label: 'Config & Changes' },
  { id: 'tool_history', label: 'Tool History' },
]

const SOURCE_BADGES = {
  metric: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
  log: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  trace: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
  change: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
}

function FormattedSnippet({ snippet, sourceType }) {
  if (!snippet) return null
  if (sourceType === 'change') {
    const lines = String(snippet).split('\n')
    return (
      <div className="space-y-0.5 font-mono text-xs">
        {lines.map((line, i) => {
          const isRemove = line.startsWith('-')
          const isAdd = line.startsWith('+')
          return (
            <div
              key={i}
              className={`rounded px-2 py-0.5 ${
                isRemove
                  ? 'bg-rose-500/10 text-rose-300'
                  : isAdd
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'text-zinc-200'
              }`}
            >
              <RedactedSnippet text={line} />
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-zinc-200">
      <RedactedSnippet text={snippet} />
    </pre>
  )
}

export default function EvidencePage({ onNavigate }) {
  const { investigation, setActiveCitationId, loadIllustrativePreview } = useConsole()
  const [sourceView, setSourceView] = useState('all')
  const [serviceFilter, setServiceFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedIds, setExpandedIds] = useState({})

  const citations = useMemo(
    () => (Array.isArray(investigation?.citations) ? investigation.citations : []),
    [investigation],
  )
  const toolHistory = useMemo(
    () =>
      Array.isArray(investigation?.investigation_trace)
        ? investigation.investigation_trace
        : [],
    [investigation],
  )

  const services = useMemo(() => {
    const set = new Set()
    citations.forEach((c) => c.service && set.add(c.service))
    return ['all', ...Array.from(set)]
  }, [citations])

  const filteredCitations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return citations.filter((c) => {
      if (
        sourceView !== 'all' &&
        sourceView !== 'tool_history' &&
        String(c.source_type || '').toLowerCase() !== sourceView
      ) {
        return false
      }
      if (serviceFilter !== 'all' && c.service !== serviceFilter) return false
      if (!q) return true
      return (
        String(c.id || '').toLowerCase().includes(q) ||
        String(c.service || '').toLowerCase().includes(q) ||
        String(c.reference || '').toLowerCase().includes(q) ||
        String(c.snippet || '').toLowerCase().includes(q)
      )
    })
  }, [citations, searchQuery, serviceFilter, sourceView])

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return toolHistory.filter((t) => {
      const argsStr = JSON.stringify(t.args || {})
      if (
        serviceFilter !== 'all' &&
        !argsStr.includes(serviceFilter) &&
        !String(t.result_summary || '').includes(serviceFilter)
      ) {
        return false
      }
      if (!q) return true
      return (
        String(t.tool_name || '').toLowerCase().includes(q) ||
        argsStr.toLowerCase().includes(q) ||
        String(t.result_summary || '').toLowerCase().includes(q)
      )
    })
  }, [toolHistory, searchQuery, serviceFilter])

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }))
  }

  return (
    <div className="space-y-10 animate-in fade-in">
      <DashboardHeroBand
        badgeText="Structured Citations & Redacted Logs"
        badgeActionLabel="Remediation Review"
        onBadgeAction={() => onNavigate('/console/remediation')}
        title={investigation ? investigation.root_cause_title : 'Evidence Explorer'}
        description="Inspect structured citations, masked secrets, configuration diffs, and bounded tool-call history returned by /api/investigate."
        actions={
          <>
            {!investigation && (
              <Button
                type="button"
                variant="gradient"
                size="lg"
                onClick={() => loadIllustrativePreview()}
                className="rounded-lg"
              >
                Preview Sample Evidence
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => onNavigate('/console/investigate')}
              className="rounded-lg"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Workbench</span>
            </Button>
          </>
        }
      />

      <div className="saas-spotlight-frame">
        {!investigation ? (
          <div className="relative z-10">
            <EmptyState
              icon={FileSearch}
              title="No investigation evidence loaded"
              description="Run an investigation or load a sample preview to explore structured citations, redacted logs, config diffs, and tool history."
              action={
                <div className="flex flex-wrap justify-center gap-2.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => loadIllustrativePreview()}
                  >
                    Preview Sample Evidence
                  </Button>
                  <Button
                    type="button"
                    variant="gradient"
                    size="sm"
                    onClick={() => onNavigate('/console/investigate')}
                  >
                    Open Workbench
                  </Button>
                </div>
              }
            />
          </div>
        ) : (
          <div className="relative z-10 space-y-5">
            <div className="saas-card space-y-4 rounded-xl p-5">
              <div
                role="tablist"
                aria-label="Evidence source views"
                className="flex flex-wrap gap-6 border-b border-white/[0.08]"
              >
                {SOURCE_VIEWS.map((view) => {
                  const isSelected = sourceView === view.id
                  return (
                    <button
                      key={view.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setSourceView(view.id)}
                      className={`border-b-2 pb-2.5 text-[13px] font-medium transition ${
                        isSelected
                          ? 'border-white text-white'
                          : 'border-transparent text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {view.label}
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-zinc-500"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter citations, references, snippets, or tool calls..."
                    aria-label="Search evidence"
                    className="w-full rounded-md border border-white/[0.1] bg-black py-1.5 pr-3 pl-8 text-xs text-zinc-100 placeholder-zinc-600 focus:border-white/35 focus:outline-none"
                  />
                </div>

                <select
                  value={serviceFilter}
                  onChange={(e) => setServiceFilter(e.target.value)}
                  aria-label="Filter by microservice"
                  className="w-full rounded-md border border-white/[0.1] bg-black px-3 py-1.5 text-xs text-zinc-200 focus:border-white/35 focus:outline-none sm:w-52"
                >
                  {services.map((svc) => (
                    <option key={svc} value={svc}>
                      {svc === 'all' ? 'All services' : svc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {sourceView === 'tool_history' ? (
              <div className="saas-card overflow-x-auto rounded-xl">
                {filteredTools.length === 0 ? (
                  <div className="p-4">
                    <EmptyState
                      icon={Wrench}
                      title="No matching tool history"
                      description="No tool calls matched your active filter."
                    />
                  </div>
                ) : (
                  <table className="w-full min-w-[680px] text-left text-xs">
                    <thead className="border-b border-white/[0.08] bg-black text-zinc-400">
                      <tr>
                        <th className="w-16 px-4 py-3 font-medium">Step</th>
                        <th className="w-48 px-4 py-3 font-medium">Tool</th>
                        <th className="w-64 px-4 py-3 font-medium">Arguments</th>
                        <th className="px-4 py-3 font-medium">Summary</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {filteredTools.map((step, idx) => (
                        <tr key={`${step.tool_name}-${idx}`}>
                          <td className="px-4 py-3 font-mono text-zinc-500">
                            #{step.step_num ?? idx + 1}
                          </td>
                          <td className="px-4 py-3 font-mono text-[#7C8DFF]">
                            {step.tool_name}
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-zinc-400">
                            {JSON.stringify(step.args || {})}
                          </td>
                          <td className="px-4 py-3 text-zinc-200">
                            {step.result_summary}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            ) : (
              <div className="saas-card overflow-x-auto rounded-xl">
                {filteredCitations.length === 0 ? (
                  <div className="p-4">
                    <EmptyState
                      icon={FileSearch}
                      title="No matching citations"
                      description="The active investigation response did not include matching citation records."
                    />
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.06]">
                    {filteredCitations.map((cit) => {
                      const expanded = expandedIds[cit.id] ?? true
                      const sourceKey = String(cit.source_type || 'metric').toLowerCase()
                      const badgeStyle =
                        SOURCE_BADGES[sourceKey] ||
                        'border-white/15 bg-white/[0.05] text-zinc-300'

                      return (
                        <div key={cit.id} className="p-5">
                          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                            <button
                              type="button"
                              onClick={() => toggleExpand(cit.id)}
                              aria-expanded={expanded}
                              className="flex flex-wrap items-center gap-2.5 text-left"
                            >
                              {expanded ? (
                                <ChevronDown className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                              ) : (
                                <ChevronRight className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                              )}
                              <span className="font-mono font-semibold text-[#7C8DFF]">
                                {cit.id}
                              </span>
                              <span
                                className={`rounded border px-2 py-0.5 font-mono text-[10.5px] uppercase ${badgeStyle}`}
                              >
                                {cit.source_type}
                              </span>
                              <span className="font-mono text-zinc-200">
                                {cit.service}
                              </span>
                              <span className="font-mono text-zinc-500">
                                {cit.reference}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveCitationId(cit.id)
                                onNavigate('/console/investigate')
                              }}
                              className="text-xs font-medium text-[#7C8DFF] hover:text-white"
                            >
                              Open in Diagnosis &rarr;
                            </button>
                          </div>

                          {expanded && (
                            <div className="mt-3 ml-6 rounded-md border border-white/[0.08] bg-black p-3.5">
                              <FormattedSnippet
                                snippet={cit.snippet}
                                sourceType={sourceKey}
                              />
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
