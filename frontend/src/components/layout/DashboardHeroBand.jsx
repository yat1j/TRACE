import { ArrowRight } from 'lucide-react'

/**
 * Centered SaaS hero header band matching saa-s-template.tsx:
 * - Centered pill eyebrow badge with action link
 * - Centered gradient display title (-0.04em tracking)
 * - Centered muted description
 * - Centered primary/secondary CTA buttons
 */
export default function DashboardHeroBand({
  badgeText,
  badgeActionLabel = null,
  onBadgeAction = null,
  title,
  description,
  actions = null,
}) {
  return (
    <section className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
      <aside className="saas-pill-badge mb-6 max-w-full">
        <span className="whitespace-nowrap text-[#9ca3af]">{badgeText}</span>
        {badgeActionLabel && onBadgeAction && (
          <button
            type="button"
            onClick={onBadgeAction}
            className="inline-flex items-center gap-1 whitespace-nowrap text-[#9ca3af] transition-all hover:text-white active:scale-95"
          >
            <span>{badgeActionLabel}</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </button>
        )}
      </aside>

      <h1 className="saas-title-grad font-display text-3xl leading-[1.12] font-medium tracking-[-0.04em] sm:text-4xl lg:text-5xl">
        {title}
      </h1>

      {description && (
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#9ca3af] sm:text-base">
          {description}
        </p>
      )}

      {actions && (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {actions}
        </div>
      )}
    </section>
  )
}
