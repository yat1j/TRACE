import {
  Activity,
  ArrowLeft,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  FileSearch,
  GitBranch,
  LayoutDashboard,
  ShieldCheck,
  X,
} from 'lucide-react'
import { CONSOLE_NAV_ITEMS } from '../../data/scenarios.js'
import TraceLogo from '../ui/TraceLogo.jsx'

const NAV_ICONS = {
  '/console': LayoutDashboard,
  '/console/investigate': Activity,
  '/console/topology': GitBranch,
  '/console/evidence': FileSearch,
  '/console/remediation': ShieldCheck,
  '/console/evaluation': BarChart3,
}

export default function Sidebar({
  currentPath,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const renderNavContent = (isMobile = false) => {
    const showLabels = isMobile || !collapsed

    return (
      <div className="flex h-full flex-col justify-between bg-[#030305]">
        <div>
          <div
            className={`flex h-14 items-center border-b border-white/[0.08] px-3.5 ${
              showLabels ? 'justify-between' : 'justify-center'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.()
                onNavigate('/')
              }}
              className="text-left"
              title="Back to TRACE home"
            >
              {showLabels ? (
                <TraceLogo size="sm" />
              ) : (
                <TraceLogo size="sm" className="[&>span:last-child]:hidden" />
              )}
            </button>

            {isMobile ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                className="inline-flex h-7 w-7 items-center justify-center rounded text-zinc-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden h-6 w-6 items-center justify-center rounded text-zinc-500 transition hover:bg-white/[0.06] hover:text-zinc-200 lg:inline-flex"
              >
                {collapsed ? (
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>

          <nav
            aria-label={isMobile ? 'Console mobile navigation' : 'Console navigation'}
            className="space-y-1 p-2.5"
          >
            {CONSOLE_NAV_ITEMS.map((item) => {
              const Icon = NAV_ICONS[item.path] || LayoutDashboard
              const isActive = currentPath === item.path
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => {
                    onCloseMobile?.()
                    onNavigate(item.path)
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  title={!showLabels ? item.label : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-md border px-2.5 py-2 text-left text-[13px] transition ${
                    isActive
                      ? 'border-white/[0.12] bg-white/[0.07] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                      : 'border-transparent font-normal text-zinc-400 hover:bg-white/[0.035] hover:text-zinc-200'
                  } ${!showLabels ? 'justify-center px-2' : ''}`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-zinc-500'
                    }`}
                    aria-hidden="true"
                  />
                  {showLabels && <span className="truncate">{item.label}</span>}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="border-t border-white/[0.08] p-2.5">
          <button
            type="button"
            onClick={() => {
              onCloseMobile?.()
              onNavigate('/')
            }}
            title={!showLabels ? 'Landing page' : undefined}
            className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-[12.5px] text-zinc-400 transition hover:bg-white/[0.04] hover:text-white ${
              !showLabels ? 'justify-center px-2' : ''
            }`}
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
            {showLabels && <span>Back to Landing</span>}
          </button>

          {showLabels && (
            <div className="mt-2 px-2.5 py-1.5 font-mono text-[10px] leading-snug text-zinc-500">
              Synthetic Testbed · Read-only
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      <aside
        className={`hidden shrink-0 border-r border-white/[0.08] bg-[#030305] transition-[width] duration-150 lg:block ${
          collapsed ? 'w-[58px]' : 'w-[224px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Console navigation drawer"
        >
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-60 border-r border-white/[0.09] bg-[#030305]">
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
