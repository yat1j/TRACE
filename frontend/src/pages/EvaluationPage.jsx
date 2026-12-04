import { useEffect } from 'react'
import { BarChart3, RefreshCw } from 'lucide-react'
import { useConsole } from '../context/consoleContext.js'
import DashboardHeroBand from '../components/layout/DashboardHeroBand.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import LoadingState from '../components/ui/LoadingState.jsx'
import { Button } from '../components/ui/saa-s-template.tsx'

function fmtNum(val, suffix = '') {
  if (val === null || val === undefined || Number.isNaN(Number(val))) {
    return 'Not available'
  }
  return `${Number(val).toLocaleString()}${suffix}`
}

function fmtUsd(val) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) {
    return 'Not available'
  }
  return `$${Number(val).toFixed(4)}`
}

function ComparisonBarChart({ title, rows, maxVal, unit = '' }) {
  return (
    <div className="saas-card rounded-xl p-5">
      <h3 className="border-b border-white/[0.08] pb-2.5 text-xs font-medium text-zinc-200">
        {title}
      </h3>
      <div className="mt-3.5 space-y-3">
        {rows.map((row) => {
          const hasVal =
            row.value !== null &&
            row.value !== undefined &&
            Number.isFinite(Number(row.value))
          const pct =
            hasVal && maxVal > 0
              ? Math.max(4, Math.min(100, (Number(row.value) / maxVal) * 100))
              : 0
          return (
            <div key={row.label}>
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">{row.label}</span>
                <span className="font-mono font-medium text-white tabular-nums">
                  {hasVal
                    ? `${Number(row.value).toLocaleString()}${unit}`
                    : 'Not available'}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-sm bg-zinc-900">
                {hasVal && (
                  <div
                    className={`h-full ${row.barClass}`}
                    style={{ width: `${pct}%` }}
                    title={`${row.label}: ${row.value}${unit}`}
                  />
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function EvaluationPage({ onNavigate }) {
  const { evalState, evalData, evalError, refreshEvalResults } = useConsole()

  useEffect(() => {
    refreshEvalResults()
  }, [refreshEvalResults])

  const hasComparisonShape = evalState === 'ready' && evalData?.trace
  const hasSummaryShape = evalState === 'ready' && evalData?.summary

  const maxTokens = hasComparisonShape
    ? Math.max(
        Number(evalData.trace?.avg_tokens || 0),
        Number(evalData.baseline?.avg_tokens || 0),
        1,
      )
    : 1

  const maxMttd = hasComparisonShape
    ? Math.max(
        Number(evalData.trace?.avg_mttd_ms || 0),
        Number(evalData.baseline?.avg_mttd_ms || 0),
        1,
      )
    : 1

  return (
    <div className="space-y-10 animate-in fade-in">
      <DashboardHeroBand
        badgeText="GET /api/eval-results · 9-Trial Benchmark"
        badgeActionLabel="Open Overview"
        onBadgeAction={() => onNavigate('/console')}
        title="Evaluation & Honest Scope"
        description="Compares TRACE against a raw-log Gemini baseline strictly from live evaluation endpoints alongside explicit prototype boundaries."
        actions={
          <Button
            type="button"
            variant="gradient"
            size="lg"
            onClick={refreshEvalResults}
            disabled={evalState === 'loading'}
            className="rounded-lg"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${evalState === 'loading' ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh Evaluation</span>
          </Button>
        }
      />

      <div className="saas-spotlight-frame">
        <div className="relative z-10 space-y-6">
          {evalState === 'loading' && (
            <LoadingState
              title="Fetching evaluation results"
              description="Requesting GET http://localhost:8000/api/eval-results..."
            />
          )}

          {evalState === 'error' && (
            <ErrorState
              title="Unable to fetch evaluation results"
              message={evalError}
              onRetry={refreshEvalResults}
            />
          )}

          {evalState === 'placeholder' && (
            <EmptyState
              icon={BarChart3}
              title="Evaluation not yet run"
              description={
                evalData?.message ||
                'Genuine benchmark results have not been generated yet. Run eval/evaluate.py against running :8000 and :8001 services to display measured figures.'
              }
              action={
                <div className="flex flex-wrap justify-center gap-2.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={refreshEvalResults}
                  >
                    Re-check Endpoint
                  </Button>
                  <Button
                    type="button"
                    variant="gradient"
                    size="sm"
                    onClick={() => onNavigate('/console/investigate')}
                  >
                    Run Investigation
                  </Button>
                </div>
              }
            />
          )}

          {hasComparisonShape && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <ComparisonBarChart
                  title="Top-1 Root-Cause Accuracy"
                  maxVal={100}
                  unit="%"
                  rows={[
                    {
                      label: evalData.trace.method || 'TRACE',
                      value: evalData.trace.top1_accuracy_pct,
                      barClass: 'bg-emerald-400',
                    },
                    ...(evalData.baseline
                      ? [
                          {
                            label: evalData.baseline.method || 'Baseline',
                            value: evalData.baseline.top1_accuracy_pct,
                            barClass: 'bg-[#7C8DFF]',
                          },
                        ]
                      : []),
                  ]}
                />
                <ComparisonBarChart
                  title="Mean Time to Diagnosis"
                  maxVal={maxMttd}
                  unit=" ms"
                  rows={[
                    {
                      label: evalData.trace.method || 'TRACE',
                      value: evalData.trace.avg_mttd_ms,
                      barClass: 'bg-emerald-400',
                    },
                    ...(evalData.baseline
                      ? [
                          {
                            label: evalData.baseline.method || 'Baseline',
                            value: evalData.baseline.avg_mttd_ms,
                            barClass: 'bg-[#7C8DFF]',
                          },
                        ]
                      : []),
                  ]}
                />
                <ComparisonBarChart
                  title="Average Token Footprint"
                  maxVal={maxTokens}
                  rows={[
                    {
                      label: evalData.trace.method || 'TRACE',
                      value: evalData.trace.avg_tokens,
                      barClass: 'bg-emerald-400',
                    },
                    ...(evalData.baseline
                      ? [
                          {
                            label: evalData.baseline.method || 'Baseline',
                            value: evalData.baseline.avg_tokens,
                            barClass: 'bg-[#7C8DFF]',
                          },
                        ]
                      : []),
                  ]}
                />
              </div>

              <div className="saas-card overflow-x-auto rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/[0.08] bg-black text-zinc-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Method</th>
                      <th className="px-4 py-3 font-medium">Top-1 Accuracy</th>
                      <th className="px-4 py-3 font-medium">Top-3 Accuracy</th>
                      <th className="px-4 py-3 font-medium">Avg MTTD</th>
                      <th className="px-4 py-3 font-medium">Avg Tokens</th>
                      <th className="px-4 py-3 font-medium">Cost / Incident</th>
                      <th className="px-4 py-3 font-medium">Misses</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {[evalData.trace, evalData.baseline]
                      .filter(Boolean)
                      .map((row, idx) => (
                        <tr key={row.method || idx}>
                          <td className="px-4 py-3 font-medium text-white">
                            {row.method || 'Method'}
                          </td>
                          <td className="px-4 py-3 font-mono text-emerald-400 tabular-nums">
                            {fmtNum(row.top1_accuracy_pct, '%')}
                            {row.correct_trials != null &&
                            row.total_trials != null
                              ? ` (${row.correct_trials}/${row.total_trials})`
                              : ''}
                          </td>
                          <td className="px-4 py-3 font-mono text-zinc-300 tabular-nums">
                            {fmtNum(row.top3_accuracy_pct, '%')}
                          </td>
                          <td className="px-4 py-3 font-mono text-zinc-300 tabular-nums">
                            {fmtNum(row.avg_mttd_ms, ' ms')}
                          </td>
                          <td className="px-4 py-3 font-mono text-zinc-300 tabular-nums">
                            {fmtNum(row.avg_tokens)}
                          </td>
                          <td className="px-4 py-3 font-mono text-white tabular-nums">
                            {fmtUsd(row.cost_per_incident_usd)}
                          </td>
                          <td className="px-4 py-3 font-mono text-zinc-300 tabular-nums">
                            {fmtNum(row.misses)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {hasSummaryShape && (
            <div className="saas-card grid grid-cols-2 divide-x divide-y divide-white/[0.08] rounded-xl sm:grid-cols-5 sm:divide-y-0">
              <div className="p-4">
                <div className="text-xs text-zinc-500">Scenarios</div>
                <div className="mt-1 font-mono text-base font-semibold text-white">
                  {fmtNum(evalData.summary.total_scenarios)}
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-zinc-500">Accuracy</div>
                <div className="mt-1 font-mono text-base font-semibold text-emerald-400">
                  {fmtNum(evalData.summary.root_cause_accuracy, '%')}
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-zinc-500">Grounding</div>
                <div className="mt-1 font-mono text-base font-semibold text-white">
                  {fmtNum(evalData.summary.citation_grounding_rate, '%')}
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-zinc-500">Avg Duration</div>
                <div className="mt-1 font-mono text-base font-semibold text-white">
                  {fmtNum(evalData.summary.avg_duration_ms, ' ms')}
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-zinc-500">Avg Cost</div>
                <div className="mt-1 font-mono text-base font-semibold text-white">
                  {fmtUsd(evalData.summary.avg_cost_usd)}
                </div>
              </div>
            </div>
          )}

          {/* Honest Scope 2x2 */}
          <section aria-labelledby="honest-scope-heading">
            <h2
              id="honest-scope-heading"
              className="mb-3 text-sm font-medium text-zinc-200"
            >
              Prototype Scope &amp; Assumptions
            </h2>
            <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
              <div className="saas-card h-full rounded-xl p-5">
                <div className="text-xs font-medium text-white">
                  Synthetic Telemetry Generation
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Metrics, logs, traces, and diffs are deterministically generated by{' '}
                  <code className="text-zinc-200">services/simulator.py</code> into{' '}
                  <code className="text-zinc-200">shared/telemetry.db</code>, not
                  scraped from a live Kubernetes cluster.
                </p>
              </div>
              <div className="saas-card h-full rounded-xl p-5">
                <div className="text-xs font-medium text-white">
                  Single-Fault Deterministic Scenarios
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Each scenario exercises one primary fault mechanism with
                  controlled red herrings rather than concurrent production outages.
                </p>
              </div>
              <div className="saas-card h-full rounded-xl p-5">
                <div className="text-xs font-medium text-white">
                  Simulated Remediation Only
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Approval calls{' '}
                  <code className="text-zinc-200">POST /remediate/{'{scenario_id}'}</code>{' '}
                  to seed a <code className="text-zinc-200">recovered</code> window
                  without modifying real infrastructure.
                </p>
              </div>
              <div className="saas-card h-full rounded-xl p-5">
                <div className="text-xs font-medium text-white">
                  Rate Limits &amp; Deterministic Fallback
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  HTTP 429 failures trigger 3-retry exponential backoff and
                  explicitly non-AI deterministic metric triage with approval
                  disabled.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
