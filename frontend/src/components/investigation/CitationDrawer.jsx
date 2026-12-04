import { X } from 'lucide-react'
import RedactedSnippet from '../ui/RedactedSnippet.jsx'

export default function CitationDrawer({ citation, onClose }) {
  if (!citation) return null

  return (
    <div
      role="region"
      aria-label={`Citation detail ${citation.id}`}
      className="saas-subcard mt-3 rounded-md p-3.5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono font-medium text-[#86A8FF]">
            {citation.id}
          </span>
          <span className="text-zinc-600">·</span>
          <span className="text-zinc-200">{citation.source_type}</span>
          <span className="text-zinc-600">·</span>
          <span className="font-mono text-zinc-400">{citation.service}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close citation drawer"
          className="rounded p-1 text-zinc-500 hover:bg-white/[0.06] hover:text-white"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-2 font-mono text-[11px] text-zinc-500">
        {citation.reference}
      </div>

      <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded border border-white/[0.06] bg-[#09090B] p-3 font-mono text-xs leading-relaxed text-zinc-200">
        <RedactedSnippet text={citation.snippet} />
      </pre>
    </div>
  )
}
