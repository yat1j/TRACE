export default function MetricCard({
  label,
  value,
  sublabel = null,
  icon: Icon = null,
  tone = 'default',
  className = '',
}) {
  const valueColor =
    tone === 'teal'
      ? 'text-[#86E8DD]'
      : tone === 'violet'
        ? 'text-[#B5A0FF]'
        : tone === 'success'
          ? 'text-[#7CE0AC]'
          : tone === 'warning'
            ? 'text-[#F5C678]'
            : tone === 'error'
              ? 'text-[#F59A9B]'
              : 'text-[#F5F4FA]'

  return (
    <div
      className={`rounded-xl border border-white/10 bg-[#15141D] px-4 py-3.5 ${className}`.trim()}
    >
      <div className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.1em] text-[#858397] uppercase">
        {Icon && <Icon className="h-3.5 w-3.5 shrink-0 text-[#858397]" aria-hidden="true" />}
        <span className="truncate">{label}</span>
      </div>
      <div
        className={`mt-1.5 font-mono text-xl font-semibold tabular-nums ${valueColor}`}
      >
        {value}
      </div>
      {sublabel && (
        <div className="mt-1 text-xs text-[#858397]">{sublabel}</div>
      )}
    </div>
  )
}
