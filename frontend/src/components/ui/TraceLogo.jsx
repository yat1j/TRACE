export default function TraceLogo({
  size = 'md',
  descriptor = null,
  className = '',
}) {
  const tracking = size === 'sm' ? 'text-[13px]' : 'text-[14px]'

  return (
    <span className={`inline-flex items-center gap-2 ${className}`.trim()}>
      <svg
        viewBox="0 0 20 20"
        className="h-4 w-4 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M10 2.5L17.5 16.5H2.5L10 2.5Z"
          fill="url(#trace-tri-grad)"
        />
        <circle cx="10" cy="11.5" r="2" fill="#030306" />
        <defs>
          <linearGradient
            id="trace-tri-grad"
            x1="10"
            y1="2.5"
            x2="10"
            y2="16.5"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#86A8FF" />
            <stop offset="1" stopColor="#3B5BDB" />
          </linearGradient>
        </defs>
      </svg>
      <span className="flex items-baseline gap-2.5 leading-none">
        <span
          className={`font-display ${tracking} font-medium tracking-[0.26em] text-[#F4F4F6] uppercase`}
        >
          TRACE
        </span>
        {descriptor && (
          <span className="font-mono text-[10px] tracking-[0.14em] text-[#6C6C7B] uppercase">
            {descriptor}
          </span>
        )}
      </span>
    </span>
  )
}
