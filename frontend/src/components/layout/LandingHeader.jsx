import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import TraceLogo from '../ui/TraceLogo.jsx'
import { Button } from '../ui/saa-s-template.tsx'

const NAV_LINKS = [
  { id: 'how-it-works', label: 'HOW IT WORKS' },
  { path: '/console/investigate', label: 'WORKBENCH' },
  { path: '/console/topology', label: 'TOPOLOGY' },
  { path: '/console/evidence', label: 'EVIDENCE' },
  { path: '/console/evaluation', label: 'EVALUATION' },
]

export default function LandingHeader({ onNavigate }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLink = (link) => {
    setMobileOpen(false)
    if (link.path) {
      onNavigate(link.path)
      return
    }
    document
      .getElementById(link.id)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-black/75 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault()
            setMobileOpen(false)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className="shrink-0"
        >
          <TraceLogo />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => handleLink(link)}
              className="font-mono text-[10px] font-medium tracking-[0.22em] text-zinc-400 uppercase transition-colors hover:text-white"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="hidden items-center md:flex">
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => onNavigate('/console')}
            className="rounded-[4px] font-mono text-[10.5px] font-semibold tracking-[0.14em] uppercase"
          >
            Open Console
          </Button>
        </div>

        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMobileOpen((p) => !p)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-white/15 text-white lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-black/95 px-5 py-4 backdrop-blur-md lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => handleLink(link)}
                className="py-2 text-left font-mono text-xs tracking-[0.16em] text-zinc-400 uppercase hover:text-white"
              >
                {link.label}
              </button>
            ))}
          </nav>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => {
              setMobileOpen(false)
              onNavigate('/console')
            }}
            className="mt-4 w-full rounded-[4px] font-mono text-xs font-semibold tracking-[0.14em] uppercase"
          >
            Open SRE Console
          </Button>
        </div>
      )}
    </header>
  )
}
