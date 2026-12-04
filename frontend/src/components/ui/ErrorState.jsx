import { AlertOctagon, RefreshCw } from 'lucide-react'

export default function ErrorState({
  title = 'Request failed',
  message,
  onRetry = null,
  retryLabel = 'Retry',
  className = '',
}) {
  return (
    <div
      role="alert"
      className={`rounded-md border border-[#F87171]/30 bg-[#F87171]/[0.06] p-4 ${className}`.trim()}
    >
      <div className="flex items-start gap-2.5">
        <AlertOctagon
          className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-xs font-semibold text-[#F4F4F6]">
            {title}
          </h3>
          {message && (
            <p className="mt-1 text-xs leading-relaxed text-[#FCA5A5]">
              {message}
            </p>
          )}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded border border-white/12 bg-[#111117] px-2.5 py-1 text-[11px] font-medium text-[#F4F4F6] transition hover:border-white/25"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              <span>{retryLabel}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
