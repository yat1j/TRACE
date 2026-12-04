import { ArrowRight } from 'lucide-react'
import { SCENARIOS } from '../../data/scenarios.js'

export default function ScenarioShowcase({ onOpenScenario }) {
  return (
    <section
      id="scenarios"
      className="scroll-mt-20 border-t border-white/[0.08] py-24"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] tracking-[0.18em] text-[#6C6C7B] uppercase">
            03 · Deterministic Testbed
          </div>
          <h2 className="mt-3 font-display text-3xl font-normal tracking-[-0.03em] text-[#F4F4F6] sm:text-4xl">
            Three reproducible fault scenarios.
          </h2>
        </div>
        <span className="font-mono text-[11px] tracking-[0.12em] text-[#6C6C7B] uppercase">
          Synthetic SQLite Scenarios
        </span>
      </div>

      {/* Crisp 3-column hairline grid (zero bubbly card clutter) */}
      <div className="mt-12 grid grid-cols-1 divide-y divide-white/[0.08] border border-white/[0.08] bg-[#07070B] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        {SCENARIOS.map((sc) => (
          <article
            key={sc.id}
            className="flex flex-col justify-between p-6 transition hover:bg-[#0D0D13] sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="text-[#86A8FF]">{sc.id}</span>
                <span className="text-[#6C6C7B]">{sc.targetService}</span>
              </div>

              <h3 className="mt-4 font-display text-xl font-medium tracking-[-0.02em] text-[#F4F4F6]">
                {sc.name}
              </h3>

              <dl className="mt-5 space-y-3 border-t border-white/[0.06] pt-4 text-xs">
                <div>
                  <dt className="font-mono text-[10px] tracking-wider text-[#6C6C7B] uppercase">
                    Symptom
                  </dt>
                  <dd className="mt-0.5 text-[#F4F4F6]">{sc.symptom}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] tracking-wider text-[#6C6C7B] uppercase">
                    Key Signal
                  </dt>
                  <dd className="mt-0.5 font-mono text-[#A1A1B0]">
                    {sc.keySignal}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] tracking-wider text-[#6C6C7B] uppercase">
                    Diagnostic Twist
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-[#A1A1B0]">
                    {sc.twist}
                  </dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              onClick={() => onOpenScenario(sc.id)}
              className="mt-7 inline-flex items-center justify-between border-t border-white/[0.08] pt-4 font-mono text-[11px] font-medium tracking-wider text-[#F4F4F6] uppercase transition hover:text-[#86A8FF]"
            >
              <span>Open in Console</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
