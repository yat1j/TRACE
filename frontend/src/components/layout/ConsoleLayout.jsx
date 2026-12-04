import { Info } from 'lucide-react'
import { useConsole } from '../../context/consoleContext.js'
import PageHeader from './PageHeader.jsx'

export default function ConsoleLayout({ currentPath, onNavigate, children }) {
  const { isIllustrativePreview, clearIllustrativePreview } = useConsole()

  return (
    <div className="relative z-10 flex min-h-screen flex-col bg-black text-zinc-100">
      <PageHeader currentPath={currentPath} onNavigate={onNavigate} />

      {isIllustrativePreview && (
        <div
          role="status"
          className="border-b border-amber-400/25 bg-amber-400/[0.06] px-6 py-2 text-xs text-amber-200"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Info className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
              <span>
                <strong className="font-semibold">
                  ILLUSTRATIVE SAMPLE PREVIEW
                </strong>{' '}
                — Showing built-in scenario fixture data for frontend inspection
                (not a live backend run). Remediation approval and evaluation
                metrics remain strictly live-only.
              </span>
            </div>
            <button
              type="button"
              onClick={clearIllustrativePreview}
              className="font-mono text-[11px] underline hover:text-white"
            >
              Clear Preview
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-6 lg:py-12">
        {children}
      </main>
    </div>
  )
}
