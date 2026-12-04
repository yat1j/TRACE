import { CheckCircle2, Info } from 'lucide-react'
import { getScenarioById } from '../../data/scenarios.js'

export default function VerificationPanel({ scenarioId, verification }) {
  if (!verification || verification.status !== 'recovered') {
    return null
  }

  const scenarioObj = getScenarioById(scenarioId)
  const beforeP99 = Number(verification.before_p99_ms)
  const afterP99 = Number(verification.after_p99_ms)
  const hasP99 = Number.isFinite(beforeP99) && Number.isFinite(afterP99)
  const dropPct =
    hasP99 && beforeP99 > 0
      ? Math.round(((beforeP99 - afterP99) / beforeP99) * 100)
      : null

  return (
    <section
      aria-labelledby="verification-heading"
      className="saas-card rounded-lg border-emerald-500/30 p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <h2 id="verification-heading" className="text-sm font-medium text-white">
            Execution &amp; Recovery Verified
          </h2>
        </div>
        {dropPct !== null && (
          <span className="font-mono text-xs font-medium text-emerald-400">
            -{dropPct}% gateway p99
          </span>
        )}
      </div>

      <div className="saas-subcard mt-4 flex items-start gap-2.5 rounded-md px-3.5 py-2.5 text-xs text-zinc-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7C8DFF]" aria-hidden="true" />
        <span>
          SIMULATED RECOVERY — telemetry was updated in the testbed; no real
          Kubernetes infrastructure was changed.
        </span>
      </div>

      <div className="saas-subcard mt-4 grid grid-cols-1 divide-y divide-white/[0.08] rounded-md sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        <div className="p-4">
          <div className="text-xs text-zinc-500">Before Remediation (p99)</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-rose-400 tabular-nums">
            {hasP99 ? `${beforeP99} ms` : 'Not returned'}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-zinc-500">After Remediation (p99)</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
            {hasP99 ? `${afterP99} ms` : 'Not returned'}
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-1 text-xs text-zinc-400">
        <div>
          Applied action:{' '}
          <code className="text-zinc-200">{verification.applied_action}</code>
        </div>
        <div>{scenarioObj.verificationNote}</div>
      </div>
    </section>
  )
}
