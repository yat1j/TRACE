import { Inbox } from 'lucide-react'

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action = null,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-lg border border-dashed border-white/[0.11] bg-zinc-950/75 px-6 py-9 text-center ${className}`.trim()}
    >
      <Icon className="h-5 w-5 text-zinc-500" aria-hidden="true" />
      <h3 className="mt-3 font-display text-sm font-medium text-white">
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-zinc-400">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
