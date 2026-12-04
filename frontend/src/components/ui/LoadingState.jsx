import { Loader2 } from 'lucide-react'

export default function LoadingState({
  title = 'Loading',
  description = null,
  className = '',
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`saas-subcard flex items-start gap-2.5 rounded-md border-white/15 p-4 ${className}`.trim()}
    >
      <Loader2
        className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#86A8FF]"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <div className="text-xs font-medium text-[#F4F4F6]">{title}</div>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-[#A1A1B0]">
            {description}
          </p>
        )}
      </div>
    </div>
  )
}
