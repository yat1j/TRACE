import { BarChart3, FileSearch, GitBranch, Layers, Wrench } from 'lucide-react'
import EmptyState from '../ui/EmptyState.jsx'
import LoadingState from '../ui/LoadingState.jsx'
import { Button } from '../ui/saa-s-template.tsx'

const TOOL_STYLES = {
  list_available_metrics: { Icon: Layers, badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
  query_metric: { Icon: BarChart3, badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' },
  search_logs: { Icon: FileSearch, badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  get_traces_and_changes: { Icon: GitBranch, badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
}

export default function ToolTrace({
  investigation,
  isRunning,
  phaseText,
  onLoadPreview,
}) {
  const steps = investigation?.investigation_trace || []
  const isDegraded =
    investigation?.status === 'degraded_fallback' ||
    investigation?.is_ai_generated === false

  const inputTokens =
    investigation?.input_tokens != null ? Number(investigation.input_tokens) : null
  const outputTokens =
    investigation?.output_tokens != null
      ? Number(investigation.output_tokens)
      : null
  const totalTokens =
    inputTokens !== null || outputTokens !== null
      ? (inputTokens || 0) + (outputTokens || 0)
      : null

  return (
    <section
      aria-labelledby="trace-heading"
      className="saas-card flex h-full flex-col gap-4 rounded-xl p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
        <div>
          <h2 id="trace-heading" className="text-sm font-medium text-white">
            Investigation Trace
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Bounded tool calls &amp; telemetry cost
          </p>
        </div>

        {investigation && (
          <span
            className={`rounded border px-2 py-0.5 font-mono text-[11px] ${
              isDegraded
                ? 'border-rose-500/35 bg-rose-500/10 text-rose-300'
                : 'border-white/10 bg-zinc-950 text-zinc-300'
            }`}
          >
            {isDegraded
              ? 'deterministic_fallback'
              : investigation.model || 'gemini-3.8-flash'}
          </span>
        )}
      </div>

      {isRunning ? (
        <LoadingState
          title="Executing bounded investigation"
          description={
            phaseText ||
            'Waiting for simulator injection and Gemini tool-calling loop to finish.'
          }
        />
      ) : !investigation ? (
        <EmptyState
          icon={Wrench}
          title="No investigation trace"
          description="Click Run Investigation when backends are online, or Preview Sample Output to inspect a bounded tool-call timeline."
          action={
            <Button type="button" variant="secondary" size="sm" onClick={onLoadPreview}>
              Preview Sample Output
            </Button>
          }
        />
      ) : (
        <>
          <div className="saas-subcard grid grid-cols-2 divide-x divide-y divide-white/[0.08] rounded-md sm:grid-cols-4 sm:divide-y-0">
            <div className="px-3 py-2.5">
              <div className="text-[11px] text-zinc-500">Duration</div>
              <div className="mt-0.5 font-mono text-xs font-semibold text-white tabular-nums">
                {investigation.duration_ms != null
                  ? `${Number(investigation.duration_ms).toFixed(0)} ms`
                  : 'N/A'}
              </div>
            </div>
            <div className="px-3 py-2.5">
              <div className="text-[11px] text-zinc-500">Tokens</div>
              <div className="mt-0.5 font-mono text-xs font-semibold text-white tabular-nums">
                {totalTokens != null ? totalTokens.toLocaleString() : 'N/A'}
              </div>
            </div>
            <div className="px-3 py-2.5">
              <div className="text-[11px] text-zinc-500">Est. Cost</div>
              <div className="mt-0.5 font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                {investigation.estimated_cost_usd != null
                  ? `$${Number(investigation.estimated_cost_usd).toFixed(5)}`
                  : 'N/A'}
              </div>
            </div>
            <div className="px-3 py-2.5">
              <div className="text-[11px] text-zinc-500">Retries</div>
              <div className="mt-0.5 font-mono text-xs font-semibold text-white tabular-nums">
                {investigation.retry_attempts ?? 0}
              </div>
            </div>
          </div>

          {steps.length === 0 ? (
            <EmptyState
              icon={Wrench}
              title="Empty trace"
              description="Backend returned an empty investigation_trace array."
            />
          ) : (
            <ol className="relative space-y-3 border-l border-white/12 pl-4">
              {steps.map((step, idx) => {
                const toolName = step.tool_name || 'unknown_tool'
                const style = TOOL_STYLES[toolName] || {
                  Icon: Wrench,
                  badge: 'bg-zinc-900 text-zinc-300 border-white/10',
                }
                const ToolIcon = style.Icon
                const stepNum = step.step_num ?? idx + 1

                return (
                  <li
                    key={`${toolName}-${stepNum}-${idx}`}
                    className="saas-subcard relative rounded-md p-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-4 -left-[21px] h-2 w-2 rounded-full bg-white ring-4 ring-black"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                          #{stepNum}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${style.badge}`}
                        >
                          <ToolIcon className="h-3 w-3" aria-hidden="true" />
                          <span>{toolName}</span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 overflow-x-auto rounded border border-white/[0.06] bg-black px-2.5 py-1.5 font-mono text-[11px] text-zinc-400">
                      {typeof step.args === 'string'
                        ? step.args
                        : JSON.stringify(step.args || {})}
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-zinc-200">
                      {step.result_summary}
                    </p>
                  </li>
                )
              })}
            </ol>
          )}
        </>
      )}
    </section>
  )
}
