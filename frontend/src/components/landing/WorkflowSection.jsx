import { useState } from 'react'
import { ArrowRight } from 'lucide-react'

const STEPS = [
  {
    num: '01',
    title: 'Trigger an incident',
    endpoint: 'POST /inject/{scenario_id}',
    summary: 'Seed deterministic baseline & incident telemetry into SQLite.',
    detail:
      'Choose a fault scenario and optional simulate_429 or missing_metric test toggles before invoking the agent.',
    route: '/console/investigate',
    action: 'Open Trigger',
  },
  {
    num: '02',
    title: 'Bounded investigation',
    endpoint: 'POST /api/investigate',
    summary: 'Gemini executes up to 6 turns across 4 read-only telemetry tools.',
    detail:
      'Enumerates metrics, queries baseline vs. incident deltas, searches pre-redacted logs, and inspects trace span edges and config diffs.',
    route: '/console/investigate',
    action: 'Inspect Trace',
  },
  {
    num: '03',
    title: 'Review evidence & uncertainty',
    endpoint: 'Observed · Inferred · Hypotheses',
    summary: 'Claims stay separated with clickable citations and gap disclosures.',
    detail:
      'Inspect ruled-out red herrings, observability gaps when signals are missing, and redacted secrets masked as [REDACTED_SECRET].',
    route: '/console/evidence',
    action: 'Open Evidence Explorer',
  },
  {
    num: '04',
    title: 'Human approval gate',
    endpoint: 'POST /api/approve-action',
    summary: 'An on-call SRE explicitly approves or blocks simulated remediation.',
    detail:
      'Review the dry-run command and risk level. Verified recovery metrics render only after a confirmed simulator response.',
    route: '/console/remediation',
    action: 'Open Remediation Gate',
  },
]

export default function WorkflowSection({ onNavigate }) {
  const [selected, setSelected] = useState(0)
  const current = STEPS[selected]

  return (
    <section
      id="workflow"
      className="scroll-mt-20 border-t border-white/[0.08] py-24"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="font-mono text-[11px] tracking-[0.18em] text-[#6C6C7B] uppercase">
            02 · Investigation Loop
          </div>
          <h2 className="mt-3 font-display text-3xl font-normal tracking-[-0.03em] text-[#F4F4F6] sm:text-4xl">
            Structured triage from symptom to verified recovery.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#A1A1B0]">
            Every investigation is bounded, read-only, and gated by explicit
            human review inside the SRE console.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {STEPS.map((step, idx) => {
              const active = idx === selected
              return (
                <div key={step.num}>
                  <button
                    type="button"
                    onClick={() => setSelected(idx)}
                    className="flex w-full items-baseline justify-between gap-4 py-4 text-left transition hover:bg-white/[0.015]"
                  >
                    <div className="flex items-baseline gap-4">
                      <span
                        className={`font-mono text-xs ${
                          active ? 'text-[#5C7CFA]' : 'text-[#6C6C7B]'
                        }`}
                      >
                        {step.num}
                      </span>
                      <div>
                        <span
                          className={`font-display text-base font-medium ${
                            active ? 'text-[#F4F4F6]' : 'text-[#A1A1B0]'
                          }`}
                        >
                          {step.title}
                        </span>
                        <p className="mt-1 text-xs text-[#6C6C7B]">
                          {step.summary}
                        </p>
                      </div>
                    </div>
                    <span className="hidden font-mono text-[11px] text-[#6C6C7B] sm:inline">
                      {active ? 'ACTIVE' : 'VIEW'}
                    </span>
                  </button>

                  {active && (
                    <div className="border-t border-white/[0.05] bg-[#0B0B10] px-4 py-4 sm:pl-10">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <code className="font-mono text-[11px] text-[#86A8FF]">
                          {current.endpoint}
                        </code>
                        <button
                          type="button"
                          onClick={() => onNavigate(current.route)}
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#F4F4F6] hover:text-[#86A8FF]"
                        >
                          <span>{current.action}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#A1A1B0]">
                        {current.detail}
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
