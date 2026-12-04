import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Loader2, ShieldAlert, XCircle } from 'lucide-react'
import ErrorState from '../ui/ErrorState.jsx'
import RedactedSnippet from '../ui/RedactedSnippet.jsx'
import { Button } from '../ui/saa-s-template.tsx'

export default function ApprovalGate({
  selectedScenario,
  investigation,
  investigationState,
  gateState,
  gateError,
  gateDecisionMeta,
  onApprove,
  onBlock,
  onGoToInvestigate,
}) {
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    if (!confirmOpen) return undefined
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setConfirmOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [confirmOpen])

  const isPreview = Boolean(investigation?._is_illustrative_preview)
  const isDegraded =
    investigation?.status === 'degraded_fallback' ||
    investigation?.is_ai_generated === false
  const hasInvestigation = Boolean(investigation)
  const scenarioMatches =
    hasInvestigation && investigation.scenario_id === selectedScenario

  const approvalDisabledReason = !hasInvestigation
    ? 'No investigation result is loaded. Run a live AI investigation before approving remediation.'
    : isPreview
      ? 'Illustrative preview mode is active. Start :8000 and :8001 and run a live investigation to exercise the approval gate.'
      : !scenarioMatches
        ? `Active investigation (${investigation.scenario_id}) does not match selected scenario (${selectedScenario}).`
        : investigationState === 'error'
          ? 'Latest investigation ended in an error; resolve and re-run first.'
          : isDegraded
            ? 'Current investigation is in non-AI deterministic fallback mode; automated approval is disabled.'
            : null

  const canApprove =
    !approvalDisabledReason &&
    gateState !== 'submitting' &&
    gateState !== 'verified'
  const canBlock =
    hasInvestigation &&
    !isPreview &&
    scenarioMatches &&
    gateState !== 'submitting' &&
    gateState !== 'blocked' &&
    gateState !== 'verified'

  const remediation = investigation?.proposed_remediation
  const citations = Array.isArray(investigation?.citations)
    ? investigation.citations
    : []

  const statusText =
    gateState === 'verified'
      ? 'Executed & Verified'
      : gateState === 'blocked'
        ? 'Blocked by SRE'
        : gateState === 'submitting'
          ? 'Submitting...'
          : gateState === 'error'
            ? 'Approval Failed'
            : approvalDisabledReason
              ? 'Approval Disabled'
              : 'Pending Review'

  return (
    <div className="space-y-5">
      <div className="saas-card rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div>
            <div className="text-xs text-zinc-400">
              Human-in-the-Loop Change Gate
            </div>
            <h2 className="mt-1 text-lg font-medium text-white">
              {remediation?.action_title ||
                `Remediation Review (${selectedScenario})`}
            </h2>
          </div>
          <span className="rounded-md border border-white/[0.1] bg-black px-3 py-1 text-xs font-medium text-zinc-200">
            {statusText}
          </span>
        </div>

        {approvalDisabledReason && (
          <div
            role="status"
            className="mt-4 flex items-start gap-3 rounded-md border border-amber-500/30 bg-amber-500/[0.07] p-4 text-xs"
          >
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-amber-200">
                Approval Path Disabled
              </div>
              <p className="mt-1 text-zinc-300">{approvalDisabledReason}</p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onGoToInvestigate}
                className="mt-3"
              >
                Open Investigation Workbench
              </Button>
            </div>
          </div>
        )}

        {hasInvestigation && (
          <div className="saas-subcard mt-5 grid grid-cols-1 divide-y divide-white/[0.08] rounded-md sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="p-3.5">
              <div className="text-xs text-zinc-500">Target Service</div>
              <div className="mt-1 font-mono text-xs font-semibold text-white">
                {investigation.root_cause_service || 'unknown'}
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-zinc-500">Risk Level</div>
              <div className="mt-1 text-xs font-semibold text-white">
                {remediation?.risk_level || 'Not specified'}
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-zinc-500">Scenario</div>
              <div className="mt-1 font-mono text-xs font-semibold text-white">
                {investigation.scenario_id}
              </div>
            </div>
          </div>
        )}

        {remediation?.expected_impact && (
          <div className="mt-5 text-[13px] leading-relaxed text-zinc-300">
            <span className="font-semibold text-white">Expected impact: </span>
            {remediation.expected_impact}
          </div>
        )}

        {remediation?.dry_run_command && (
          <div className="mt-4 rounded-md border border-white/[0.08] bg-black p-4">
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <span>Dry-run command</span>
              <span className="font-mono">POST /api/approve-action</span>
            </div>
            <code className="mt-2 block break-all font-mono text-xs text-emerald-300">
              $ {remediation.dry_run_command}
            </code>
          </div>
        )}

        {citations.length > 0 && (
          <div className="mt-5">
            <div className="text-xs font-medium text-zinc-300">
              Supporting Evidence ({citations.length})
            </div>
            <div className="saas-subcard mt-2 divide-y divide-white/[0.06] rounded-md">
              {citations.map((cit) => (
                <div key={cit.id} className="p-3 text-xs">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-[#7C8DFF]">
                      {cit.id} · {cit.service}
                    </span>
                    <span className="text-zinc-500">{cit.reference}</span>
                  </div>
                  <div className="mt-1 font-mono text-zinc-200">
                    <RedactedSnippet text={cit.snippet} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-5">
          <button
            type="button"
            disabled={!canApprove}
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {gateState === 'submitting' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {gateState === 'verified'
                ? 'Approved & Verified'
                : 'Approve Remediation'}
            </span>
          </button>

          <button
            type="button"
            disabled={!canBlock}
            onClick={onBlock}
            className="inline-flex items-center gap-2 rounded-md border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{gateState === 'blocked' ? 'Action Blocked' : 'Block Action'}</span>
          </button>
        </div>

        {gateState === 'blocked' && (
          <div
            role="status"
            className="mt-4 rounded-md border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
          >
            <strong>Blocked:</strong>{' '}
            {gateDecisionMeta?.message || 'Action blocked by SRE'}. Simulator
            remediation was not invoked.
          </div>
        )}

        {gateState === 'error' && gateError && (
          <div className="mt-4">
            <ErrorState
              title="Remediation approval failed"
              message={gateError}
            />
          </div>
        )}

        <p className="mt-4 text-xs text-zinc-500">
          Client-side gating prevents accidental approval of degraded or preview
          runs; production deployments also require server-side authorization
          checks on <code className="text-zinc-300">POST /api/approve-action</code>.
        </p>
      </div>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-remediation-title"
        >
          <div className="saas-card w-full max-w-md rounded-lg p-5 shadow-2xl">
            <div className="text-xs font-medium text-[#7C8DFF]">
              Confirm Simulated Remediation
            </div>
            <h3
              id="confirm-remediation-title"
              className="mt-1.5 text-base font-medium text-white"
            >
              {remediation?.action_title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Sends{' '}
              <code className="text-zinc-200">
                {`{ "scenario_id": "${selectedScenario}", "approved": true }`}
              </code>{' '}
              to <code className="text-zinc-200">POST /api/approve-action</code>.
            </p>
            <div className="mt-3 flex items-start gap-2 rounded border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Sent once with no automatic retries.</span>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setConfirmOpen(false)}
              >
                Cancel
              </Button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false)
                  onApprove()
                }}
                className="rounded-md bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
              >
                Confirm &amp; Execute
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
