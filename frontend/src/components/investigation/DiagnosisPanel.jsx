import { AlertTriangle, ArrowRight, ChevronRight, FileSearch, ShieldAlert } from 'lucide-react'
import TelemetryChart from '../charts/TelemetryChart.jsx'
import CitationDrawer from './CitationDrawer.jsx'
import EpistemicTabs from './EpistemicTabs.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import { Button } from '../ui/saa-s-template.tsx'

export default function DiagnosisPanel({
  investigation,
  activeCitationId,
  onSelectCitation,
  onNavigate,
  onLoadPreview,
}) {
  if (!investigation) {
    return (
      <section
        aria-labelledby="diagnosis-heading"
        className="saas-card flex h-full flex-col rounded-xl p-5"
      >
        <div className="border-b border-white/[0.08] pb-3">
          <h2 id="diagnosis-heading" className="text-sm font-medium text-white">
            Diagnosis &amp; Evidence
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Root cause, uncertainty, epistemic separation, and citations
          </p>
        </div>
        <div className="mt-4">
          <EmptyState
            icon={FileSearch}
            title="Awaiting investigation result"
            description="Run an investigation or load a sample preview to inspect root-cause localization, observed facts, and citations."
            action={
              <Button type="button" variant="secondary" size="sm" onClick={onLoadPreview}>
                Preview Sample Output
              </Button>
            }
          />
        </div>
      </section>
    )
  }

  const isDegraded =
    investigation.status === 'degraded_fallback' ||
    investigation.is_ai_generated === false
  const confidence = Number(investigation.confidence_score ?? 0)
  const confidenceColor =
    isDegraded || confidence < 50
      ? 'bg-rose-400'
      : confidence < 80
        ? 'bg-amber-400'
        : 'bg-emerald-400'

  const citations = Array.isArray(investigation.citations)
    ? investigation.citations
    : []
  const activeCitation =
    citations.find((c) => c.id === activeCitationId) || null
  const gaps = Array.isArray(investigation.observability_gaps)
    ? investigation.observability_gaps
    : []
  const ruledOut = Array.isArray(investigation.ruled_out_causes)
    ? investigation.ruled_out_causes
    : []
  const topAnomalies = Array.isArray(investigation.top_metric_anomalies)
    ? investigation.top_metric_anomalies
    : []
  const remediation = investigation.proposed_remediation || null

  return (
    <section
      aria-labelledby="diagnosis-heading"
      className="saas-card flex h-full flex-col gap-4 rounded-xl p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-rose-300">
              {investigation.root_cause_service || 'unknown'}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              {investigation.incident_id || investigation.scenario_id}
            </span>
            {investigation._is_illustrative_preview && (
              <span className="rounded border border-amber-400/35 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">
                ILLUSTRATIVE
              </span>
            )}
          </div>
          <h2
            id="diagnosis-heading"
            className="mt-2 text-base font-medium leading-snug text-white"
          >
            {investigation.root_cause_title}
          </h2>
        </div>

        <div className="w-28 shrink-0">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-400">Confidence</span>
            <span className="font-mono font-semibold text-white tabular-nums">
              {confidence}%
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-900">
            <div
              className={`h-full ${confidenceColor}`}
              style={{ width: `${Math.max(0, Math.min(100, confidence))}%` }}
            />
          </div>
        </div>
      </div>

      {isDegraded && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-md border border-rose-500/35 bg-rose-500/[0.08] p-3.5 text-xs"
        >
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
            aria-hidden="true"
          />
          <div>
            <div className="font-semibold text-rose-200">
              Deterministic Metric Triage Fallback (Non-AI Output)
            </div>
            <p className="mt-1 text-zinc-200">
              {investigation.banner ||
                'Gemini API unavailable — showing deterministic metric triage only.'}
            </p>
            {investigation.fallback_reason && (
              <div className="mt-1 font-mono text-[11px] text-rose-300">
                {investigation.fallback_reason}
              </div>
            )}
          </div>
        </div>
      )}

      {investigation.scenario_id && !gaps.length && (
        <TelemetryChart scenarioId={investigation.scenario_id} />
      )}

      <div className="rounded-md border border-amber-400/25 bg-amber-400/[0.04] p-3.5 text-xs">
        <div className="font-medium text-amber-300">
          Uncertainty &amp; Observability Gaps
        </div>
        <p className="mt-1 leading-relaxed text-zinc-300">
          {investigation.uncertainty_reason || 'None reported.'}
        </p>
        {gaps.length > 0 && (
          <ul className="mt-2 space-y-1 text-amber-200">
            {gaps.map((gap, i) => (
              <li key={i} className="flex items-start gap-2">
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
                  aria-hidden="true"
                />
                <span>{gap}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {topAnomalies.length > 0 && (
        <div className="saas-subcard rounded-md p-3.5">
          <div className="text-xs font-medium text-zinc-300">
            Deterministic Metric Anomalies
          </div>
          <div className="mt-2 divide-y divide-white/[0.06]">
            {topAnomalies.map((item, idx) => (
              <div
                key={`${item.service}-${item.metric_name}-${idx}`}
                className="flex items-center justify-between gap-2 py-2 font-mono text-xs"
              >
                <span className="text-zinc-200">
                  {item.service}.{item.metric_name}
                </span>
                <span className="text-zinc-400 tabular-nums">
                  {item.baseline_avg} &rarr; {item.incident_avg} (
                  {item.delta_pct >= 0 ? '+' : ''}
                  {item.delta_pct}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <EpistemicTabs breakdown={investigation.epistemic_breakdown} />

      <div className="border-t border-white/[0.08] pt-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-300">
            Evidence Citations ({citations.length})
          </span>
          <button
            type="button"
            onClick={() => onNavigate('/console/evidence')}
            className="text-xs font-medium text-[#7C8DFF] hover:text-white"
          >
            Open Evidence Explorer &rarr;
          </button>
        </div>

        {citations.length === 0 ? (
          <p className="mt-2 text-xs text-zinc-500">No citations returned.</p>
        ) : (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {citations.map((cit) => {
              const isSelected = activeCitationId === cit.id
              return (
                <button
                  key={cit.id}
                  type="button"
                  onClick={() => onSelectCitation(isSelected ? null : cit.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs transition ${
                    isSelected
                      ? 'border-white/40 bg-white/[0.1] text-white'
                      : 'border-white/[0.08] bg-zinc-950 text-zinc-300 hover:border-white/25'
                  }`}
                >
                  <span className="text-[#7C8DFF]">{cit.id}</span>
                  <span className="max-w-[155px] truncate">{cit.reference}</span>
                  <ChevronRight
                    className={`h-3 w-3 transition-transform ${
                      isSelected ? 'rotate-90' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              )
            })}
          </div>
        )}

        <CitationDrawer
          citation={activeCitation}
          onClose={() => onSelectCitation(null)}
        />
      </div>

      <div className="border-t border-white/[0.08] pt-3.5">
        <div className="text-xs font-medium text-zinc-300">
          Ruled-Out Causes ({ruledOut.length})
        </div>
        {ruledOut.length === 0 ? (
          <p className="mt-1.5 text-xs text-zinc-500">
            No services listed as ruled out.
          </p>
        ) : (
          <div className="saas-subcard mt-2 divide-y divide-white/[0.06] rounded-md">
            {ruledOut.map((rc, i) => (
              <div key={`${rc.service}-${i}`} className="px-3 py-2.5 text-xs">
                <span className="font-mono font-medium text-emerald-400">
                  {rc.service}
                </span>
                <p className="mt-1 leading-relaxed text-zinc-400">
                  {rc.reason}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {remediation && (
        <div className="saas-subcard flex flex-col justify-between gap-3 rounded-md p-4 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <div className="text-xs text-zinc-400">
              Proposed Remediation · {remediation.risk_level || 'LOW'}
            </div>
            <div className="mt-0.5 text-sm font-medium text-white">
              {remediation.action_title}
            </div>
          </div>
          <Button
            type="button"
            variant="gradient"
            size="sm"
            onClick={() => onNavigate('/console/remediation')}
            className="shrink-0"
          >
            <span>
              {isDegraded ? 'Inspect Gate (Disabled)' : 'Review Remediation'}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      )}
    </section>
  )
}
