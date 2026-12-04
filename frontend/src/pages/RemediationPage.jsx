import { useConsole } from '../context/consoleContext.js'
import { getScenarioById } from '../data/scenarios.js'
import DashboardHeroBand from '../components/layout/DashboardHeroBand.jsx'
import ApprovalGate from '../components/remediation/ApprovalGate.jsx'
import VerificationPanel from '../components/remediation/VerificationPanel.jsx'

export default function RemediationPage({ onNavigate }) {
  const {
    selectedScenario,
    investigation,
    investigationState,
    gateState,
    gateError,
    verification,
    gateDecisionMeta,
    submitRemediationDecision,
  } = useConsole()

  const scenarioObj = getScenarioById(selectedScenario)

  return (
    <div className="space-y-10 animate-in fade-in">
      <DashboardHeroBand
        badgeText="Human-in-the-Loop Change Gate"
        badgeActionLabel="View Evaluation"
        onBadgeAction={() => onNavigate('/console/evaluation')}
        title="Remediation Review"
        description="Explicit SRE authorization gate with strict dry-run preview, scenario matching guards, and post-execution recovery verification."
      />

      <div className="saas-spotlight-frame">
        <div className="relative z-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <ApprovalGate
              selectedScenario={selectedScenario}
              investigation={investigation}
              investigationState={investigationState}
              gateState={gateState}
              gateError={gateError}
              gateDecisionMeta={gateDecisionMeta}
              onApprove={() => submitRemediationDecision(true)}
              onBlock={() => submitRemediationDecision(false)}
              onGoToInvestigate={() => onNavigate('/console/investigate')}
            />

            {gateState === 'verified' && (
              <VerificationPanel
                scenarioId={selectedScenario}
                verification={verification}
              />
            )}
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="saas-card rounded-xl p-5">
              <div className="border-b border-white/[0.08] pb-2.5 text-xs font-medium text-zinc-300">
                Review Context
              </div>
              <dl className="mt-3.5 space-y-3 text-xs">
                <div>
                  <dt className="text-zinc-500">Selected Scenario</dt>
                  <dd className="mt-0.5 font-medium text-zinc-200">
                    {scenarioObj.name} ({scenarioObj.id})
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Verification Context</dt>
                  <dd className="mt-0.5 leading-relaxed text-zinc-400">
                    {scenarioObj.verificationNote}
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Endpoint</dt>
                  <dd className="mt-0.5 font-mono text-[#7C8DFF]">
                    POST /api/approve-action
                  </dd>
                </div>
              </dl>
            </div>

            <div className="saas-card rounded-xl p-5">
              <div className="border-b border-white/[0.08] pb-2.5 text-xs font-medium text-zinc-300">
                Safety Invariants
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-400">
                <li>
                  • Disabled when degraded fallback is active or scenario mismatches.
                </li>
                <li>
                  • Verified state renders strictly on{' '}
                  <code className="text-zinc-200">executed_and_verified</code>.
                </li>
                <li>• Request errors never trigger mock recovery states.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
