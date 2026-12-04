const DOT_COLORS = {
  neutral: 'bg-[#6C6C7B]',
  violet: 'bg-[#8B6BFA]',
  teal: 'bg-[#5EEAD4]',
  success: 'bg-[#34D399]',
  warning: 'bg-[#FBBF24]',
  error: 'bg-[#F87171]',
  degraded: 'bg-[#F87171]',
}

const TEXT_COLORS = {
  neutral: 'text-[#A1A1B0] border-white/[0.08] bg-white/[0.02]',
  violet: 'text-[#C4B5FD] border-[#8B6BFA]/30 bg-[#8B6BFA]/[0.08]',
  teal: 'text-[#99F6E4] border-[#5EEAD4]/25 bg-[#5EEAD4]/[0.06]',
  success: 'text-[#6EE7B7] border-[#34D399]/25 bg-[#34D399]/[0.06]',
  warning: 'text-[#FCD34D] border-[#FBBF24]/25 bg-[#FBBF24]/[0.06]',
  error: 'text-[#FCA5A5] border-[#F87171]/30 bg-[#F87171]/[0.08]',
  degraded: 'text-[#FCA5A5] border-[#F87171]/35 bg-[#F87171]/[0.10]',
}

export default function StatusBadge({
  variant = 'neutral',
  label,
  icon: CustomIcon = null,
  className = '',
  size = 'sm',
}) {
  const dotColor = DOT_COLORS[variant] || DOT_COLORS.neutral
  const textStyle = TEXT_COLORS[variant] || TEXT_COLORS.neutral
  const sizing =
    size === 'xs'
      ? 'px-2 py-0.5 text-[10.5px]'
      : 'px-2.5 py-1 text-[11px]'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border font-mono font-medium tracking-tight ${sizing} ${textStyle} ${className}`.trim()}
    >
      {CustomIcon ? (
        <CustomIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : (
        <span
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`}
          aria-hidden="true"
        />
      )}
      <span>{label}</span>
    </span>
  )
}
