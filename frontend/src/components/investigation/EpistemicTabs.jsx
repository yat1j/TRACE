import { useState } from 'react'

const TABS = [
  { id: 'observed', label: 'Observed', dot: 'bg-emerald-400', labelColor: 'text-emerald-400' },
  { id: 'inferred', label: 'Inferred', dot: 'bg-sky-400', labelColor: 'text-sky-400' },
  { id: 'hypotheses', label: 'Hypotheses', dot: 'bg-amber-400', labelColor: 'text-amber-400' },
  { id: 'all', label: 'All', dot: null, labelColor: 'text-zinc-400' },
]

export default function EpistemicTabs({ breakdown }) {
  const [activeTab, setActiveTab] = useState('observed')

  const observed = Array.isArray(breakdown?.observed) ? breakdown.observed : []
  const inferred = Array.isArray(breakdown?.inferred) ? breakdown.inferred : []
  const hypotheses = Array.isArray(breakdown?.hypotheses)
    ? breakdown.hypotheses
    : Array.isArray(breakdown?.hypothesis)
      ? breakdown.hypothesis
      : []

  const counts = {
    observed: observed.length,
    inferred: inferred.length,
    hypotheses: hypotheses.length,
    all: observed.length + inferred.length + hypotheses.length,
  }

  const renderList = (items, meta, emptyMsg) => {
    if (items.length === 0) {
      return <div className="py-3 text-xs text-zinc-500">{emptyMsg}</div>
    }
    return items.map((entry, idx) => (
      <div key={`${meta.id}-${idx}`} className="py-2.5">
        <div className={`text-[11px] font-medium ${meta.labelColor}`}>
          {meta.label}
        </div>
        <p className="mt-1 text-[13px] leading-relaxed text-zinc-200">
          {entry}
        </p>
      </div>
    ))
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label="Epistemic breakdown"
        className="flex flex-wrap gap-5 border-b border-white/[0.08]"
      >
        {TABS.map((tab) => {
          const isSelected = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-xs font-medium transition ${
                isSelected
                  ? 'border-white text-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {tab.dot && <span className={`h-1.5 w-1.5 rounded-full ${tab.dot}`} />}
              <span>
                {tab.label} ({counts[tab.id]})
              </span>
            </button>
          )
        })}
      </div>

      <div className="divide-y divide-white/[0.06]">
        {(activeTab === 'observed' || activeTab === 'all') &&
          renderList(observed, TABS[0], 'No observed items reported.')}
        {(activeTab === 'inferred' || activeTab === 'all') &&
          renderList(
            inferred,
            TABS[1],
            'No inferred causal links reported (expected in deterministic fallback).',
          )}
        {(activeTab === 'hypotheses' || activeTab === 'all') &&
          renderList(hypotheses, TABS[2], 'No open hypotheses remaining.')}
      </div>
    </div>
  )
}
