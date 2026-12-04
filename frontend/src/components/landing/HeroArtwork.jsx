import {
  Activity,
  GitBranch,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react'

/**
 * Layered microservice causal topology artwork for the TRACE hero.
 * Illustrates api-gateway -> auth-service / order-service -> payment-service / inventory-service
 * with curved causal paths, moving telemetry pulses (respecting prefers-reduced-motion),
 * translucent evidence slabs, and floating glass information panels.
 */
export default function HeroArtwork() {
  return (
    <div className="relative mx-auto w-full max-w-[600px]">
      {/* Subtle violet-to-teal atmospheric aura behind the diagram */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-3xl opacity-80"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 70% 60% at 48% 46%, rgba(139, 107, 250, 0.22) 0%, rgba(90, 50, 200, 0.08) 42%, transparent 74%), radial-gradient(ellipse 52% 44% at 72% 62%, rgba(134, 232, 221, 0.14) 0%, transparent 70%)',
        }}
      />

      {/* Primary layered topology frame */}
      <div className="trace-glass-panel relative overflow-hidden rounded-2xl p-4 sm:p-6">
        {/* Top micro-bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#86E8DD]" />
            <span className="font-mono text-[11px] tracking-[0.14em] text-[#B7B5C5] uppercase">
              Causal Topology View
            </span>
          </div>
          <span className="rounded border border-[#8B6BFA]/35 bg-[#8B6BFA]/10 px-2 py-0.5 font-mono text-[10px] tracking-wider text-[#CFC0FF] uppercase">
            Illustrative Architecture
          </span>
        </div>

        {/* SVG Distributed Microservice Graph */}
        <div className="relative mt-3">
          <svg
            viewBox="0 0 540 320"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Microservice topology illustrating causal investigation from api-gateway through order-service, auth-service, payment-service, and inventory-service"
          >
            <defs>
              <linearGradient id="causal-edge" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8B6BFA" />
                <stop offset="100%" stopColor="#86E8DD" />
              </linearGradient>
              <linearGradient id="slab-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.015)" />
              </linearGradient>
              <filter id="node-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <path
                id="path-gw-order"
                d="M 118 160 C 176 160, 188 188, 236 188"
              />
              <path
                id="path-order-pay"
                d="M 328 188 C 378 188, 384 236, 424 236"
              />
              <path
                id="path-gw-auth"
                d="M 118 148 C 176 148, 188 76, 236 76"
              />
              <path
                id="path-order-inv"
                d="M 328 176 C 378 176, 384 114, 424 114"
              />
            </defs>

            {/* Background subtle coordinate crosshairs */}
            <g stroke="rgba(255,255,255,0.05)" strokeWidth="1">
              <line x1="0" y1="76" x2="540" y2="76" strokeDasharray="3 6" />
              <line x1="0" y1="188" x2="540" y2="188" strokeDasharray="3 6" />
              <line x1="175" y1="16" x2="175" y2="304" strokeDasharray="3 6" />
              <line x1="378" y1="16" x2="378" y2="304" strokeDasharray="3 6" />
            </g>

            {/* Translucent decorative telemetry slabs behind nodes */}
            <rect
              x="16"
              y="26"
              width="148"
              height="44"
              rx="10"
              fill="url(#slab-grad)"
              stroke="rgba(255,255,255,0.09)"
            />
            <text
              x="28"
              y="44"
              fill="#86E8DD"
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="1.2"
            >
              METRIC SIGNAL
            </text>
            <text
              x="28"
              y="59"
              fill="#B7B5C5"
              fontSize="9.5"
              fontFamily="Inter, sans-serif"
            >
              baseline vs. incident
            </text>

            <rect
              x="362"
              y="22"
              width="162"
              height="44"
              rx="10"
              fill="url(#slab-grad)"
              stroke="rgba(255,255,255,0.09)"
            />
            <text
              x="374"
              y="40"
              fill="#B5A0FF"
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="1.2"
            >
              CHANGE DETECTED
            </text>
            <text
              x="374"
              y="55"
              fill="#B7B5C5"
              fontSize="9.5"
              fontFamily="Inter, sans-serif"
            >
              config &amp; deploy diff
            </text>

            <rect
              x="16"
              y="246"
              width="172"
              height="44"
              rx="10"
              fill="url(#slab-grad)"
              stroke="rgba(255,255,255,0.09)"
            />
            <text
              x="28"
              y="264"
              fill="#86E8DD"
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="1.2"
            >
              TRACE CORRELATION
            </text>
            <text
              x="28"
              y="279"
              fill="#B7B5C5"
              fontSize="9.5"
              fontFamily="Inter, sans-serif"
            >
              span edge isolation
            </text>

            {/* Secondary healthy paths */}
            <use
              href="#path-gw-auth"
              fill="none"
              stroke="rgba(183, 181, 197, 0.24)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <use
              href="#path-order-inv"
              fill="none"
              stroke="rgba(183, 181, 197, 0.24)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <use
              href="#path-order-pay"
              fill="none"
              stroke="rgba(134, 232, 221, 0.3)"
              strokeWidth="1.75"
            />

            {/* Highlighted causal investigation path: api-gateway -> order-service */}
            <use
              href="#path-gw-order"
              fill="none"
              stroke="url(#causal-edge)"
              strokeWidth="4.5"
              opacity="0.22"
            />
            <use
              href="#path-gw-order"
              fill="none"
              stroke="url(#causal-edge)"
              strokeWidth="2.2"
            />

            {/* Animated telemetry particles along paths (hidden on reduced-motion) */}
            <g className="motion-reduce:hidden">
              <circle r="3.2" fill="#86E8DD" filter="url(#node-glow)">
                <animateMotion dur="3.4s" repeatCount="indefinite">
                  <mpath href="#path-gw-order" />
                </animateMotion>
              </circle>
              <circle r="2.4" fill="#8B6BFA">
                <animateMotion dur="3.4s" begin="1.7s" repeatCount="indefinite">
                  <mpath href="#path-gw-order" />
                </animateMotion>
              </circle>
              <circle r="2.2" fill="#86E8DD" opacity="0.75">
                <animateMotion dur="4.2s" repeatCount="indefinite">
                  <mpath href="#path-order-pay" />
                </animateMotion>
              </circle>
              <circle r="1.9" fill="#B7B5C5" opacity="0.5">
                <animateMotion dur="4.8s" repeatCount="indefinite">
                  <mpath href="#path-gw-auth" />
                </animateMotion>
              </circle>
            </g>

            {/* Node: api-gateway (Entrypoint / Symptom) */}
            <g transform="translate(18, 126)">
              <rect
                width="104"
                height="58"
                rx="12"
                fill="#15141D"
                stroke="rgba(139, 107, 250, 0.55)"
                strokeWidth="1.25"
              />
              <circle cx="16" cy="18" r="4" fill="#8B6BFA" />
              <text
                x="26"
                y="21"
                fill="#858397"
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
              >
                ENTRY
              </text>
              <text
                x="14"
                y="38"
                fill="#F5F4FA"
                fontSize="11"
                fontWeight="600"
                fontFamily="DM Sans, sans-serif"
              >
                api-gateway
              </text>
              <text
                x="14"
                y="50"
                fill="#B7B5C5"
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
              >
                symptom surface
              </text>
            </g>

            {/* Node: auth-service */}
            <g transform="translate(234, 48)">
              <rect
                width="98"
                height="54"
                rx="12"
                fill="#15141D"
                stroke="rgba(255, 255, 255, 0.14)"
              />
              <circle cx="15" cy="18" r="3.5" fill="#52C48A" />
              <text
                x="24"
                y="21"
                fill="#858397"
                fontSize="8"
                fontFamily="JetBrains Mono, monospace"
              >
                TOKEN AUTH
              </text>
              <text
                x="14"
                y="39"
                fill="#F5F4FA"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="DM Sans, sans-serif"
              >
                auth-service
              </text>
            </g>

            {/* Node: order-service (Causal Candidate Highlight) */}
            <g transform="translate(234, 156)">
              <rect
                width="102"
                height="62"
                rx="12"
                fill="#1B1925"
                stroke="url(#causal-edge)"
                strokeWidth="1.6"
              />
              <circle cx="16" cy="18" r="4" fill="#86E8DD" />
              <text
                x="26"
                y="21"
                fill="#86E8DD"
                fontSize="8"
                fontFamily="JetBrains Mono, monospace"
              >
                ISOLATED CAUSE
              </text>
              <text
                x="14"
                y="39"
                fill="#F5F4FA"
                fontSize="11"
                fontWeight="600"
                fontFamily="DM Sans, sans-serif"
              >
                order-service
              </text>
              <text
                x="14"
                y="52"
                fill="#B7B5C5"
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
              >
                evidence linked
              </text>
            </g>

            {/* Node: inventory-service */}
            <g transform="translate(422, 86)">
              <rect
                width="104"
                height="54"
                rx="12"
                fill="#15141D"
                stroke="rgba(255, 255, 255, 0.14)"
              />
              <circle cx="15" cy="18" r="3.5" fill="#858397" />
              <text
                x="24"
                y="21"
                fill="#858397"
                fontSize="8"
                fontFamily="JetBrains Mono, monospace"
              >
                RULED OUT
              </text>
              <text
                x="14"
                y="39"
                fill="#F5F4FA"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="DM Sans, sans-serif"
              >
                inventory-service
              </text>
            </g>

            {/* Node: payment-service */}
            <g transform="translate(422, 208)">
              <rect
                width="104"
                height="54"
                rx="12"
                fill="#15141D"
                stroke="rgba(134, 232, 221, 0.25)"
              />
              <circle cx="15" cy="18" r="3.5" fill="#86E8DD" />
              <text
                x="24"
                y="21"
                fill="#858397"
                fontSize="8"
                fontFamily="JetBrains Mono, monospace"
              >
                DOWNSTREAM
              </text>
              <text
                x="14"
                y="39"
                fill="#F5F4FA"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="DM Sans, sans-serif"
              >
                payment-service
              </text>
            </g>
          </svg>
        </div>

        {/* Floating / Anchored Glass Information Panels (A, B, C) */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {/* Panel A — Investigation Engine */}
          <div className="animate-trace-slab rounded-xl border border-white/12 bg-[#100F17]/85 p-3.5 backdrop-blur-md">
            <div className="flex items-center gap-2 text-[#B5A0FF]">
              <GitBranch className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-mono text-[10.5px] font-semibold tracking-wider uppercase">
                Investigation Engine
              </span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#B7B5C5]">
              <li className="flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-[#8B6BFA]" />
                <span>Bounded tool execution</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-[#8B6BFA]" />
                <span>Evidence-linked reasoning</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-[#8B6BFA]" />
                <span>Investigation trace</span>
              </li>
            </ul>
          </div>

          {/* Panel B — Human Review Gate */}
          <div className="animate-trace-slab-alt rounded-xl border border-white/12 bg-[#100F17]/85 p-3.5 backdrop-blur-md">
            <div className="flex items-center gap-2 text-[#86E8DD]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-mono text-[10.5px] font-semibold tracking-wider uppercase">
                Human Review Gate
              </span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#B7B5C5]">
              <li className="flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-[#86E8DD]" />
                <span>Proposed remediation</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-[#86E8DD]" />
                <span>Explicit approval required</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-[#86E8DD]" />
                <span>Post-action verification</span>
              </li>
            </ul>
          </div>

          {/* Panel C — Evidence Chain */}
          <div className="animate-trace-slab rounded-xl border border-white/12 bg-[#100F17]/85 p-3.5 backdrop-blur-md">
            <div className="flex items-center gap-2 text-[#F5F4FA]">
              <Layers className="h-3.5 w-3.5 shrink-0 text-[#8B6BFA]" aria-hidden="true" />
              <span className="font-mono text-[10.5px] font-semibold tracking-wider uppercase">
                Evidence Chain
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-xs text-[#B7B5C5]">
              <span className="inline-flex items-center gap-1 rounded bg-white/[0.04] px-2 py-1 font-mono text-[10.5px]">
                <Activity className="h-3 w-3 text-[#86E8DD]" aria-hidden="true" />
                Metrics
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-white/[0.04] px-2 py-1 font-mono text-[10.5px]">
                Logs
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-white/[0.04] px-2 py-1 font-mono text-[10.5px]">
                Traces
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-white/[0.04] px-2 py-1 font-mono text-[10.5px]">
                <SlidersHorizontal className="h-3 w-3 text-[#B5A0FF]" aria-hidden="true" />
                Changes
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
