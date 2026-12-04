export default function TelemetryChart({ scenarioId }) {
  const specs = {
    queue_bottleneck: {
      metric: 'worker_queue_wait_ms (order-service)',
      baselineLabel: '18 ms',
      incidentLabel: '1,850 ms',
      points: [12, 13, 12, 14, 13, 12, 78, 86, 92, 95, 91, 94],
      color: '#7C8DFF',
    },
    payment_latency: {
      metric: 'payment_external_latency_ms (payment-service)',
      baselineLabel: '90 ms',
      incidentLabel: '2,450 ms',
      points: [15, 16, 15, 17, 16, 15, 82, 91, 96, 94, 98, 95],
      color: '#22D3EE',
    },
    bad_config: {
      metric: 'auth_401_rate (auth-service)',
      baselineLabel: '0.1%',
      incidentLabel: '78.0%',
      points: [6, 6, 7, 6, 6, 7, 74, 79, 82, 80, 84, 81],
      color: '#F87171',
    },
  }

  const cfg = specs[scenarioId] || specs.queue_bottleneck
  const width = 360
  const height = 88
  const stepX = width / (cfg.points.length - 1)
  const coords = cfg.points.map((val, i) => ({
    x: i * stepX,
    y: height - (val / 100) * (height - 14) - 7,
  }))

  const linePath = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ')
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`
  const splitX = stepX * 5.5

  return (
    <div className="saas-subcard rounded-md p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono text-[11px] text-zinc-300">{cfg.metric}</span>
        <span className="font-mono text-[11px] text-zinc-400">
          {cfg.baselineLabel} &rarr;{' '}
          <span className="font-semibold text-white">{cfg.incidentLabel}</span>
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-2.5 h-20 w-full overflow-visible"
        role="img"
        aria-label={`Synthetic window curve for ${cfg.metric}`}
      >
        <defs>
          <linearGradient id={`area-${scenarioId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={cfg.color} stopOpacity="0.26" />
            <stop offset="100%" stopColor={cfg.color} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        <line
          x1={splitX}
          y1="0"
          x2={splitX}
          y2={height}
          stroke="rgba(255,255,255,0.14)"
          strokeDasharray="3 3"
        />
        <text
          x={splitX - 6}
          y="10"
          textAnchor="end"
          fill="#6b7280"
          fontSize="8.5"
          fontFamily="JetBrains Mono, monospace"
        >
          baseline
        </text>
        <text
          x={splitX + 6}
          y="10"
          textAnchor="start"
          fill="#9ca3af"
          fontSize="8.5"
          fontFamily="JetBrains Mono, monospace"
        >
          incident
        </text>

        <path d={areaPath} fill={`url(#area-${scenarioId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={cfg.color}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
