const SAFETY_CONTROLS = [
  {
    key: 'READ-ONLY ACCESS',
    detail:
      'Investigation queries open SQLite in ?mode=ro so diagnostics never mutate state.',
  },
  {
    key: 'PRE-AGGREGATION REDACTION',
    detail:
      'API keys, passwords, and Bearer tokens become [REDACTED_SECRET] before grouping or LLM prompts.',
  },
  {
    key: 'EPISTEMIC SEPARATION',
    detail:
      'Observed telemetry, causal inferences, and hypotheses are partitioned strictly.',
  },
  {
    key: 'OBSERVABILITY GAPS',
    detail:
      'Missing signals lower confidence and surface explicit gaps instead of guessed values.',
  },
  {
    key: 'HUMAN APPROVAL GATE',
    detail:
      'Remediation requires explicit approval and verifies simulated recovery.',
  },
  {
    key: 'DETERMINISTIC FALLBACK',
    detail:
      'HTTP 429 rate limits trigger rule-based metric triage clearly labeled as non-AI.',
  },
]

export default function TrustSection() {
  return (
    <section
      id="trust"
      className="scroll-mt-20 border-t border-white/[0.08] py-24"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="font-mono text-[11px] tracking-[0.18em] text-[#6C6C7B] uppercase">
            04 · Trust &amp; Safety
          </div>
          <h2 className="mt-3 font-display text-3xl font-normal tracking-[-0.03em] text-[#F4F4F6] sm:text-4xl">
            Controlled investigation. Zero autonomous mutations.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#A1A1B0]">
            TRACE operates on a deterministic synthetic telemetry testbed. It
            does not monitor a live Kubernetes cluster, and remediation updates
            simulated recovery windows rather than real production workloads.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:col-span-7">
          {SAFETY_CONTROLS.map((item) => (
            <div
              key={item.key}
              className="border-t border-white/[0.08] pt-4"
            >
              <div className="font-mono text-[11px] tracking-[0.12em] text-[#86A8FF]">
                {item.key}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#A1A1B0]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
