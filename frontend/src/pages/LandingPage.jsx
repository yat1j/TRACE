import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight } from 'lucide-react'
import LandingHeader from '../components/layout/LandingHeader.jsx'
import HeroSphereCanvas from '../components/landing/HeroSphereCanvas.jsx'
import TraceLogo from '../components/ui/TraceLogo.jsx'
import { SCENARIOS } from '../data/scenarios.js'

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Seed Synthetic Telemetry',
    detail:
      'Inject deterministic metrics, redacted logs, traces, and deployment diffs via POST /inject/{scenario_id}.',
  },
  {
    step: '02',
    title: 'Bounded Gemini Loop',
    detail:
      'Runs at most 6 tool-calling turns across 4 read-only telemetry tools with 429 exponential backoff.',
  },
  {
    step: '03',
    title: 'Epistemic Citations',
    detail:
      'Separates directly observed records from causal inferences, open hypotheses, and ruled-out services.',
  },
  {
    step: '04',
    title: 'Human Review Gate',
    detail:
      'Requires explicit SRE approval or block before simulating remediation and verifying p99 recovery.',
  },
]

export default function LandingPage({ onNavigate }) {
  const stageRef = useRef(null)
  const [scrollPhase, setScrollPhase] = useState(0)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = stageRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight)
      const p = Math.max(0, Math.min(1, -rect.top / maxScroll))
      setScrollPhase(p)
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // Clean handoff: Phase 1 fades completely to 0 before Phase 2 enters at full crisp contrast
  const heroOpacity = Math.max(0, 1 - scrollPhase * 4.0)
  const secondOpacity = Math.max(
    0,
    Math.min(1, (scrollPhase - 0.28) / 0.18),
  )

  return (
    <div className="relative min-h-screen bg-black text-white">
      <LandingHeader onNavigate={onNavigate} />

      {/* Continuous Velaris sphere -> full-viewport geometric constellation canvas across entire landing page */}
      <HeroSphereCanvas stageRef={stageRef} />

      {/* STICKY HERO + DISPERSION STAGE (compact height so zero dead space below Phase 2 CTA) */}
      <section ref={stageRef} className="relative z-10 h-[132vh]">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          {/* Phase 1: Centered Headline directly over Sphere */}
          <div
            style={{
              opacity: heroOpacity,
              transform: `translate(-50%, calc(-50% - ${(scrollPhase * 28).toFixed(1)}px))`,
              pointerEvents: heroOpacity > 0.2 ? 'auto' : 'none',
            }}
            className="absolute top-[49%] left-1/2 z-10 w-full max-w-4xl px-5 text-center"
          >
            <h1 className="font-display text-[40px] leading-[1.06] font-normal tracking-[-0.03em] text-white sm:text-[58px] lg:text-[66px]">
              Find the root cause.
              <br />
              Follow the evidence.
              <br />
              Stay in control.
            </h1>
          </div>

          {/* Phase 1 Bottom-Centered Subcopy + gentle scroll cue */}
          <div
            style={{
              opacity: Math.max(0, 1 - scrollPhase * 4.5),
              pointerEvents: heroOpacity > 0.2 ? 'auto' : 'none',
            }}
            className="absolute inset-x-0 bottom-8 z-10 mx-auto max-w-md px-5 text-center"
          >
            <p className="text-[13px] leading-[1.65] text-zinc-400">
              Continuously correlating metrics, logs, distributed traces, and
              configuration changes across your services under human review.
            </p>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('how-it-works')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase transition hover:text-white"
            >
              <span>Scroll to explore</span>
              <ArrowDown className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          {/* Phase 2: Dispersed Geometric Wireframe Statement (crisp 100% contrast) */}
          <div
            style={{
              opacity: secondOpacity,
              transform: `translate(-50%, calc(-50% + ${((1 - secondOpacity) * 20).toFixed(1)}px))`,
              pointerEvents: secondOpacity > 0.35 ? 'auto' : 'none',
            }}
            className="absolute top-[48%] left-1/2 z-10 w-full max-w-3xl px-5 text-center"
          >
            <h2 className="font-display text-[28px] leading-[1.18] font-normal tracking-[-0.025em] text-white sm:text-[38px] lg:text-[44px]">
              Symptoms surface at the edge.
            </h2>
            <p className="mt-4 font-display text-[20px] leading-[1.36] font-normal tracking-[-0.02em] text-zinc-200 sm:text-[30px]">
              We prove which service failed across bounded telemetry,
              autonomously, before remediation executes.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('/console')}
                className="inline-flex items-center gap-2 rounded-[4px] bg-[#2D5BFF] px-6 py-2.5 font-mono text-[11px] font-medium tracking-[0.15em] text-white uppercase shadow-[0_0_28px_rgba(45,91,255,0.45)] transition hover:bg-[#3F6BFF]"
              >
                <span>Open SRE Console</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/console/investigate')}
                className="inline-flex items-center gap-2 rounded-[4px] border border-white/18 bg-black/60 px-5 py-2.5 font-mono text-[11px] tracking-[0.15em] text-zinc-200 uppercase backdrop-blur-sm transition hover:border-white/35 hover:text-white"
              >
                <span>Workbench</span>
              </button>
            </div>
          </div>

          {/* Seamless viewport bottom horizon ambient light (no hard cut) */}
        </div>
      </section>

      {/* HOW IT WORKS + SCENARIOS (Seamless flow right below Phase 2 with zero dead space) */}
      <section
        id="how-it-works"
        className="relative z-10 -mt-28 pt-2 pb-20"
      >
        <div className="mx-auto max-w-[1280px] space-y-16 px-5 sm:px-8">
          {/* 4-Step Architecture Flow */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] tracking-[0.2em] text-[#7C8DFF] uppercase">
                  How TRACE Works
                </div>
                <h2 className="mt-2 font-display text-2xl font-normal tracking-[-0.025em] text-white sm:text-3xl">
                  Evidence-linked triage with bounded tool execution
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/console')}
                className="font-mono text-[11px] tracking-[0.14em] text-zinc-300 uppercase transition hover:text-white"
              >
                Explore Console &rarr;
              </button>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-lg border border-white/[0.1] bg-black/60 p-5 backdrop-blur-md transition hover:border-white/25"
                >
                  <div className="font-mono text-[11px] text-[#7C8DFF]">
                    STEP {item.step}
                  </div>
                  <h3 className="mt-2.5 font-display text-base font-medium text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Deterministic Synthetic Scenarios */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                  Deterministic Fault Catalog
                </div>
                <h2 className="mt-2 font-display text-2xl font-normal tracking-[-0.025em] text-white sm:text-3xl">
                  Deterministic Synthetic Scenarios
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/console/investigate')}
                className="font-mono text-[11px] tracking-[0.14em] text-[#7C8DFF] uppercase transition hover:text-white"
              >
                Launch Full Console &rarr;
              </button>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
              {SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() =>
                    onNavigate(
                      `/console/investigate?scenario=${encodeURIComponent(sc.id)}`,
                    )
                  }
                  className="group flex flex-col justify-between rounded-lg border border-white/[0.1] bg-black/60 p-6 text-left backdrop-blur-md transition hover:border-white/28 hover:bg-black/75"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                      <span className="text-[#7C8DFF]">{sc.id}</span>
                      <span className="rounded border border-white/[0.1] bg-black/80 px-2 py-0.5 text-[10px] text-zinc-300">
                        {sc.targetService}
                      </span>
                    </div>
                    <div className="mt-3 font-display text-base font-medium text-white">
                      {sc.name}
                    </div>
                    <div className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      {sc.symptom}
                    </div>
                  </div>
                  <div className="mt-5 flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.12em] text-zinc-300 uppercase transition group-hover:text-white">
                    <span>Open in Workbench</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/[0.08] bg-black/70 py-8 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-8">
          <TraceLogo size="sm" />
          <div className="font-mono text-[10px] tracking-[0.16em] text-zinc-500 uppercase">
            RESEARCH PROTOTYPE · SYNTHETIC TELEMETRY TESTBED
          </div>
        </div>
      </footer>
    </div>
  )
}
